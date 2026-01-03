from sqlalchemy import Column, String, Enum
from .database import Base
import uuid
import enum
from sqlalchemy import Column, String, Enum, DateTime
from .timezone_utils import now_jakarta

class Role(str, enum.Enum):
    superadmin = "superadmin"
    admin = "admin"
    user = "user"

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)  # Renamed from password_hash to match SQL
    role = Column(Enum(Role), default=Role.user)
    created_at = Column(DateTime, default=now_jakarta)


