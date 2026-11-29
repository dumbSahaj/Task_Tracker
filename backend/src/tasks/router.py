from fastapi import APIRouter, Depends
from src.utils.db import get_db
from src.tasks import controller
from src.tasks.dtos import TaskSchema
from src.utils.helpers import is_authenticated
from src.users.models import UserModel

task_routes = APIRouter(prefix = "/tasks")

@task_routes.post("/create")
def create_task(body:TaskSchema, db = Depends(get_db), user:UserModel = Depends(is_authenticated)):
    return controller.create_task(body,db,user)

@task_routes.get("/all_tasks")
def get_all_tasks(db = Depends(get_db), user:UserModel = Depends(is_authenticated)):
    return controller.get_tasks(db,user)

@task_routes.get("/one_task/{task_id}")
def get_one_task(task_id:int,db = Depends(get_db), user:UserModel = Depends(is_authenticated)):
    return controller.get_one_task(task_id,db,user)

@task_routes.put( "/update_task/{task_id}" )
def update_task(task_id : int , body: TaskSchema , db = Depends(get_db), user:UserModel = Depends(is_authenticated)):
    return controller.update_task(task_id,body,db,user)

@task_routes.delete("/delete_task/{task_id}")
def delete_task(task_id:int,db = Depends(get_db), user:UserModel = Depends(is_authenticated)):
    return controller.delete_task(task_id,db,user)