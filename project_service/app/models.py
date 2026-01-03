from sqlalchemy import Column, String, Enum, Date, Text, DateTime
from .database import Base
import uuid
import enum
from .timezone_utils import now_jakarta

class TaskPriority(str, enum.Enum):
    High = "High"
    Medium = "Medium"
    Low = "Low"

class TaskStatus(str, enum.Enum):
    Todo = "Todo"
    InProgress = "In Progress"
    Done = "Done"

class Task(Base):
    __tablename__ = "tasks"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(50), nullable=True)
    priority = Column(Enum(TaskPriority), default=TaskPriority.Medium)
    deadline = Column(DateTime, nullable=True)
    assignee = Column(String(255), nullable=True) # Added assignee field
    created_at = Column(DateTime, default=now_jakarta)
    status = Column(Enum(TaskStatus), default=TaskStatus.Todo)
