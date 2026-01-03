from dotenv import load_dotenv
import os
load_dotenv()

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from . import models, schemas, auth, database, redis_client
from datetime import timedelta, datetime, timezone

models.Base.metadata.create_all(bind=database.engine)

models.Base.metadata.create_all(bind=database.engine)

enable_swagger = os.getenv("ENABLE_SWAGGER", "False").lower() == "true"
app = FastAPI(
    docs_url="/docs" if enable_swagger else None,
    redoc_url="/redoc" if enable_swagger else None,
    openapi_url="/openapi.json" if enable_swagger else None
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        # Check blacklist (Redis)
        if redis_client.is_token_blacklisted(token):
            raise credentials_exception
            
        payload = jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        email: str = payload.get("sub")
        role: str = payload.get("role")
        if email is None:
            raise credentials_exception
        token_data = schemas.TokenData(email=email, role=models.Role(role))
    except JWTError:
        raise credentials_exception
    user = db.query(models.User).filter(models.User.email == token_data.email).first()
    if user is None:
        raise credentials_exception
    return user

# Dependency to check if user is superadmin
async def get_superadmin_user(current_user: models.User = Depends(get_current_user)):
    if current_user.role != models.Role.superadmin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only superadmin can access this resource"
        )
    return current_user

@app.post("/auth/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_username = db.query(models.User).filter(models.User.username == user.username).first()
    if db_username:
        raise HTTPException(status_code=400, detail="Username already taken")
    
    hashed_password = auth.get_password_hash(user.password)
    # Note: model field is 'password' now, not 'password_hash'
    new_user = models.User(
        username=user.username,
        email=user.email, 
        password=hashed_password, 
        role=user.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/auth/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # Try to find user by username first, then by email
    user = db.query(models.User).filter(models.User.username == form_data.username).first()
    if not user:
        user = db.query(models.User).filter(models.User.email == form_data.username).first()
    
    if not user or not auth.verify_password(form_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.email, "role": user.role.value}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/auth/logout")
def logout(token: str = Depends(oauth2_scheme)):
    """Revoke the current access token"""
    if redis_client.is_token_blacklisted(token):
         return {"detail": "Token already revoked"}
    
    # Calculate remaining time for the token
    try:
        payload = jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        exp = payload.get("exp")
        if exp:
            now = datetime.now(timezone.utc).timestamp()
            ttl = int(exp - now)
            if ttl > 0:
                redis_client.add_token_to_blacklist(token, ttl)
    except JWTError:
        pass # If token is invalid/expired, no need to blacklist
        
    return {"detail": "Successfully logged out"}

@app.get("/auth/me", response_model=schemas.UserResponse)
def read_users_me(current_user: models.User = Depends(get_current_user)):
    return current_user

@app.get("/auth/users", response_model=list[schemas.UserResponse])
def read_all_users(db: Session = Depends(get_db)):
    users = db.query(models.User).filter(models.User.role == models.Role.user).all()
    return users

# --- SUPERADMIN ENDPOINTS ---

@app.get("/auth/all-users", response_model=list[schemas.UserResponse])
def get_all_users(
    current_user: models.User = Depends(get_superadmin_user),
    db: Session = Depends(get_db)
):
    """Get all users including admins (superadmin only)"""
    users = db.query(models.User).all()
    return users

@app.post("/auth/admin/users", response_model=schemas.UserResponse)
def create_user_admin(
    user_data: schemas.UserAdminCreate,
    current_user: models.User = Depends(get_superadmin_user),
    db: Session = Depends(get_db)
):
    """Create a new user or admin (superadmin only)"""
    # Check if email exists
    if db.query(models.User).filter(models.User.email == user_data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Check if username exists
    if db.query(models.User).filter(models.User.username == user_data.username).first():
        raise HTTPException(status_code=400, detail="Username already taken")
    
    hashed_password = auth.get_password_hash(user_data.password)
    new_user = models.User(
        username=user_data.username,
        email=user_data.email,
        password=hashed_password,
        role=user_data.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.put("/auth/admin/users/{user_id}", response_model=schemas.UserResponse)
def update_user_admin(
    user_id: str,
    user_data: schemas.UserUpdate,
    current_user: models.User = Depends(get_superadmin_user),
    db: Session = Depends(get_db)
):
    """Update user details (superadmin only)"""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prevent superadmin from modifying other superadmins
    if user.role == models.Role.superadmin and user.id != current_user.id:
        raise HTTPException(status_code=403, detail="Cannot modify other superadmins")
    
    # Update fields if provided
    if user_data.username is not None:
        # Check if username is taken by another user
        existing = db.query(models.User).filter(
            models.User.username == user_data.username,
            models.User.id != user_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Username already taken")
        user.username = user_data.username
    
    if user_data.email is not None:
        # Check if email is taken by another user
        existing = db.query(models.User).filter(
            models.User.email == user_data.email,
            models.User.id != user_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        user.email = user_data.email
    
    if user_data.role is not None:
        # Prevent changing superadmin role
        if user.role == models.Role.superadmin:
            raise HTTPException(status_code=403, detail="Cannot change superadmin role")
        user.role = user_data.role
    
    if user_data.password is not None:
        user.password = auth.get_password_hash(user_data.password)
    
    db.commit()
    db.refresh(user)
    return user

@app.delete("/auth/admin/users/{user_id}")
def delete_user_admin(
    user_id: str,
    current_user: models.User = Depends(get_superadmin_user),
    db: Session = Depends(get_db)
):
    """Delete a user (superadmin only)"""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prevent deleting superadmins
    if user.role == models.Role.superadmin:
        raise HTTPException(status_code=403, detail="Cannot delete superadmin users")
    
    db.delete(user)
    db.commit()
    return {"detail": "User deleted successfully"}

# --- PASSWORD UPDATE ENDPOINT (All authenticated users) ---

@app.put("/auth/password")
def update_password(
    password_data: schemas.PasswordUpdate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update current user's password"""
    # Verify current password
    if not auth.verify_password(password_data.current_password, current_user.password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )
    
    # Update to new password
    current_user.password = auth.get_password_hash(password_data.new_password)
    db.commit()
    return {"detail": "Password updated successfully"}

@app.get("/auth/debug-redis")
def debug_redis():
    try:
        redis_client.r.ping()
        return {"status": "ok", "host": redis_client.REDIS_HOST, "port": redis_client.REDIS_PORT}
    except Exception as e:
        return {"status": "error", "message": str(e), "host": redis_client.REDIS_HOST}

