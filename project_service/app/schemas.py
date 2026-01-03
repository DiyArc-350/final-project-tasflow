from pydantic import BaseModel, UUID4
from datetime import datetime
from typing import Optional

class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    assignee: Optional[str] = None
    category: Optional[str] = None
    priority: Optional[str] = "Medium"
    deadline: Optional[datetime] = None
    status: Optional[str] = "Todo"

class TaskCreate(TaskBase):
    user_id: UUID4

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    priority: Optional[str] = None
    deadline: Optional[datetime] = None
    status: Optional[str] = None

class TaskResponse(TaskBase):
    id: UUID4
    user_id: UUID4
    assignee: Optional[str] = None
    created_at: datetime
    status: str

    class Config:
        orm_mode = True
        # Allow population by field name (created_at) or alias (createdAt)
        populate_by_name = True
        # Generate camelCase aliases for all fields
        alias_generator = lambda field_name: ''.join(
            word.capitalize() if i > 0 else word
            for i, word in enumerate(field_name.split('_'))
        )
        # Tell Pydantic to use aliases when serializing to JSON
        by_alias = True
