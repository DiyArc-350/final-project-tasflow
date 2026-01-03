#!/usr/bin/env python3
"""
Seed script to create superadmin user with proper password hash.
Run this script after database initialization to ensure superadmin exists.
"""

import sys
import os
from passlib.context import CryptContext

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal, engine
from app.models import User, Role, Base
import uuid

# Create the password context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def seed_superadmin():
    """Create or update the superadmin user"""
    db = SessionLocal()
    
    try:
        # Create tables if they don't exist
        Base.metadata.create_all(bind=engine)
        
        # Check if superadmin exists
        superadmin_email = "diarcnolife@gmail.com"
        superadmin = db.query(User).filter(User.email == superadmin_email).first()
        
        if superadmin:
            print(f"Superadmin user already exists: {superadmin_email}")
            print(f"Username: {superadmin.username}")
            print(f"Role: {superadmin.role.value}")
        else:
            # Create superadmin user
            password_hash = pwd_context.hash("diarc1234")
            
            new_superadmin = User(
                id=str(uuid.uuid4()),
                username="superadmin",
                email=superadmin_email,
                password=password_hash,
                role=Role.superadmin
            )
            
            db.add(new_superadmin)
            db.commit()
            
            print("✅ Superadmin user created successfully!")
            print(f"Email: {superadmin_email}")
            print(f"Password: diarc1234")
            print(f"Username: superadmin")
            print("\nYou can now login with these credentials.")
        
    except Exception as e:
        print(f"❌ Error seeding superadmin: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("Seeding superadmin user...")
    seed_superadmin()
