from sqlalchemy.orm import Session
from src.tasks.dtos import TaskSchema
from src.tasks.models import TaskModel
from fastapi import HTTPException
from src.users.models import UserModel


def create_task(body:TaskModel, db:Session, user:UserModel):
    data = body.model_dump()
    new_task = TaskModel(title = data["title"], 
                         description = data["description"], 
                         is_completed = data["is_completed"],
                         user_id = user.id
                         )
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    return {"status":"task created success",
            "data":new_task}


def get_tasks(db:Session, user:UserModel):
    tasks = db.query(TaskModel).filter(TaskModel.user_id == user.id).all()
    return {"status":"ALL TASKS","data":tasks}


def get_one_task(task_id: int, db: Session, user: UserModel):
    one_task = db.query(TaskModel).filter(
        TaskModel.id == task_id,
        TaskModel.user_id == user.id
    ).first()

    if not one_task:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    return {"status": "task fetched", "data": one_task}

def update_task(task_id : int , body: TaskSchema , db :Session, user:UserModel):
    one_task:TaskModel = db.query(TaskModel).get(task_id)
    if not one_task:
        raise HTTPException(404,detail="Task ID is incorrect")

    if one_task.user_id != user.id:
        raise HTTPException(404, detail="action not allowed")

    body = body.model_dump()
    for field , value in body.items():
        setattr(one_task,field, value)

    db.add(one_task)
    db.commit()
    db.refresh(one_task)

    return {"status":"task updated","data":one_task}

def delete_task(task_id:int,db:Session,user=UserModel):
    one_task = db.query(TaskModel).get(task_id)
    if not one_task:
        return HTTPException(404,detail="Task ID is incorrect")

    if one_task.user_id != user.id:
        raise HTTPException(404, detail="action not allowed")

    
    db.delete(one_task)
    db.commit()
    
    return{"status":"task deleted success"}