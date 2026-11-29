from pydantic import BaseModel

class UserSchema(BaseModel):
    name:str
    username:str
    enc_password:str
    email:str

class LoginSchema(BaseModel):
    username:str
    enc_password:str

class UserResponse(BaseModel):
    name:str
    username:str
    email:str
    id:int