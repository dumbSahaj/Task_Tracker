from fastapi import FastAPI
from src.utils.db import Base, engine
from src.tasks.router import task_routes
from src.users.router import user_routes
from fastapi.middleware.cors import CORSMiddleware 

Base.metadata.create_all(engine)




app = FastAPI()
app.include_router(task_routes)
app.include_router(user_routes)

