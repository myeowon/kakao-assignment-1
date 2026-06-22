import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel
from typing import Optional

load_dotenv(".env.local")

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./todos.db")
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Todo(Base):
    __tablename__ = "todos"
    id = Column(Integer, primary_key=True, index=True)
    text = Column(String, nullable=False)
    completed = Column(Boolean, default=False)
    date = Column(String, nullable=False)  # YYYY-MM-DD
    order = Column(Integer, default=0)


Base.metadata.create_all(bind=engine)

app = FastAPI(title="Todo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class TodoCreate(BaseModel):
    text: str
    date: str
    completed: bool = False


class TodoUpdate(BaseModel):
    text: Optional[str] = None
    completed: Optional[bool] = None
    date: Optional[str] = None


class TodoReorder(BaseModel):
    to_id: int
    insert_before: bool


class TodoResponse(BaseModel):
    id: int
    text: str
    completed: bool
    date: str
    order: int

    model_config = {"from_attributes": True}


@app.get("/todos", response_model=list[TodoResponse])
def get_todos(
    date: Optional[str] = None,
    filter: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Todo)
    if date:
        query = query.filter(Todo.date == date)
    if filter == "active":
        query = query.filter(Todo.completed == False)
    elif filter == "completed":
        query = query.filter(Todo.completed == True)
    if search:
        query = query.filter(Todo.text.contains(search))
    return query.order_by(Todo.order, Todo.id).all()


@app.post("/todos", response_model=TodoResponse, status_code=201)
def create_todo(body: TodoCreate, db: Session = Depends(get_db)):
    max_order = db.query(Todo).filter(Todo.date == body.date).count()
    todo = Todo(text=body.text, completed=body.completed, date=body.date, order=max_order)
    db.add(todo)
    db.commit()
    db.refresh(todo)
    return todo


@app.get("/todos/{todo_id}", response_model=TodoResponse)
def get_todo(todo_id: int, db: Session = Depends(get_db)):
    todo = db.query(Todo).filter(Todo.id == todo_id).first()
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    return todo


@app.put("/todos/{todo_id}", response_model=TodoResponse)
def update_todo(todo_id: int, body: TodoUpdate, db: Session = Depends(get_db)):
    todo = db.query(Todo).filter(Todo.id == todo_id).first()
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    if body.text is not None:
        todo.text = body.text
    if body.completed is not None:
        todo.completed = body.completed
    if body.date is not None:
        todo.date = body.date
    db.commit()
    db.refresh(todo)
    return todo


@app.delete("/todos/{todo_id}", status_code=204)
def delete_todo(todo_id: int, db: Session = Depends(get_db)):
    todo = db.query(Todo).filter(Todo.id == todo_id).first()
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    db.delete(todo)
    db.commit()


@app.put("/todos/{todo_id}/reorder", response_model=list[TodoResponse])
def reorder_todo(todo_id: int, body: TodoReorder, db: Session = Depends(get_db)):
    dragged = db.query(Todo).filter(Todo.id == todo_id).first()
    target = db.query(Todo).filter(Todo.id == body.to_id).first()
    if not dragged or not target:
        raise HTTPException(status_code=404, detail="Todo not found")

    todos = (
        db.query(Todo)
        .filter(Todo.date == dragged.date, Todo.completed == dragged.completed)
        .order_by(Todo.order, Todo.id)
        .all()
    )

    items = [t for t in todos if t.id != todo_id]
    target_index = next((i for i, t in enumerate(items) if t.id == body.to_id), None)
    if target_index is None:
        return todos

    insert_at = target_index if body.insert_before else target_index + 1
    items.insert(insert_at, dragged)

    for i, t in enumerate(items):
        t.order = i

    db.commit()
    return db.query(Todo).filter(Todo.date == dragged.date).order_by(Todo.order, Todo.id).all()
