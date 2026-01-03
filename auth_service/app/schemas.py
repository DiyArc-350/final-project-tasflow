from pydantic import BaseModel, EmailStr, UUID4
from datetime import datetime
from .models import Role

class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    username: str
    password: str
    role: Role = Role.user

class UserLogin(UserBase):
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: str | None = None
    role: Role | None = None

class UserResponse(UserBase):
    id: UUID4
    username: str
    role: Role
    created_at: datetime

    class Config:
        orm_mode = True

class UserUpdate(BaseModel):
    username: str | None = None
    email: EmailStr | None = None
    role: Role | None = None
    password: str | None = None

class PasswordUpdate(BaseModel):
    current_password: str
    new_password: str

class UserAdminCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    role: Role
