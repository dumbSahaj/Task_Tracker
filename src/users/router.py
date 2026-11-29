from fastapi import APIRouter, Depends, status, Request
from src.utils.db import get_db
from src.users import controller
from src.users.dtos import UserSchema, LoginSchema, UserResponse
from sqlalchemy.orm import Session


user_routes = APIRouter(prefix = "/user")

@user_routes.post("/register", status_code = status.HTTP_201_CREATED)
async def register(body:UserSchema,db:Session=Depends(get_db)):
    return await controller.register(body,db)

@user_routes.post("/login", status_code = status.HTTP_200_OK )
def login(body:LoginSchema, db:Session=Depends(get_db) ):
     return controller.login(body,db)

@user_routes.get("/is_auth", response_model=UserResponse )
def is_authenticated(request:Request, db:Session=Depends(get_db)):
     return controller.is_authenticated(request,db)