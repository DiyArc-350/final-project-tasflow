from fastapi import FastAPI, Depends, HTTPException
import os
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from . import database, models, schemas
from .timezone_utils import now_jakarta

# Create tables
database.Base.metadata.create_all(bind=database.engine)

app = FastAPI(
    docs_url="/docs" if os.getenv("ENABLE_SWAGGER", "False").lower() == "true" else None,
    redoc_url="/redoc" if os.getenv("ENABLE_SWAGGER", "False").lower() == "true" else None,
    openapi_url="/openapi.json" if os.getenv("ENABLE_SWAGGER", "False").lower() == "true" else None
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
def health_check():
    return {"status": "ok", "service": "project_service"}

# Task CRUD Endpoints
@app.get("/tasks", response_model=List[schemas.TaskResponse])
def get_tasks(db: Session = Depends(get_db)):
    tasks = db.query(models.Task).all()
    return tasks

@app.post("/tasks", response_model=schemas.TaskResponse)
def create_task(task: schemas.TaskCreate, db: Session = Depends(get_db)):
    new_task = models.Task(
        title=task.title,
        user_id=str(task.user_id), # Convert UUID to string for MySQL
        description=task.description,
        assignee=task.assignee, # Save assignee name
        category=task.category,
        priority=models.TaskPriority(task.priority) if task.priority else models.TaskPriority.Medium,
        deadline=task.deadline,
        status=models.TaskStatus.Todo
    )
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    return new_task

@app.put("/tasks/{task_id}", response_model=schemas.TaskResponse)
def update_task(task_id: str, task_update: schemas.TaskUpdate, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Update fields if provided
    if task_update.title is not None:
        task.title = task_update.title
    if task_update.description is not None:
        task.description = task_update.description
    if task_update.category is not None:
        task.category = task_update.category
    if task_update.priority is not None:
        task.priority = models.TaskPriority(task_update.priority)
    if task_update.deadline is not None:
        task.deadline = task_update.deadline
    if task_update.status is not None:
        task.status = models.TaskStatus(task_update.status)
    
    db.commit()
    db.refresh(task)
    return task

@app.delete("/tasks/{task_id}")
def delete_task(task_id: str, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    db.delete(task)
    db.commit()
    return {"message": "Task deleted successfully"}
