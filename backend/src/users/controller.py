from src.users.dtos import UserSchema,LoginSchema
from src.users.models import UserModel
from sqlalchemy.orm import Session
from fastapi import HTTPException, status, Request
from pwdlib import PasswordHash
import jwt
from src.utils.settings import settings
from datetime import datetime,timedelta
from jwt.exceptions import InvalidTokenError
from src.utils.mail import send_email


password_hash = PasswordHash.recommended()

def get_password_hash(password):
    return password_hash.hash(password)

def verify_password(plain_password, hashed_password):
    return password_hash.verify(plain_password, hashed_password)

async def register(body:UserSchema,db:Session):
    ## username validation 
    is_user = db.query(UserModel).filter(UserModel.username == body.username).first()
    if is_user:
        raise HTTPException(400,detail = "Username already exist..")
    ## email validation only unique
    is_mail = db.query(UserModel).filter(UserModel.email == body.email).first()
    if is_mail:
        raise HTTPException(400,detail = "Email already exist..")

    hash_password = get_password_hash(body.enc_password)

    new_user = UserModel(
        name = body.name,
        username = body.username,
        enc_password = hash_password,
        email = body.email
    )
    print(hash_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    ## res = await send_email([new_user.email]) ## mail sending is not working properly so commented it for now
    ## print(res)

    return {"status":"registration success"}

def login(body:LoginSchema,db:Session):
    user = db.query(UserModel).filter(UserModel.username == body.username).first()
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="wrong username" )

    if not verify_password(body.enc_password, user.enc_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="wrong password bitch")

    exp_time = datetime.now()+timedelta(minutes=settings.EXP_TIME)
    
    token = jwt.encode({"_id":user.id ,"exp":exp_time.timestamp()}, settings.SECRET_KEY, settings.ALGORITHM)


    return {"message":"login success..","token":token}

def is_authenticated(request:Request, db :Session):
    try: 
        token = request.headers.get("authorization")
        if not token:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="unauth nigg..")
        token = token.split(" ")[-1]

        data = jwt.decode(token,settings.SECRET_KEY, settings.ALGORITHM )

        user_id = data.get("_id")
    
        user = db.query(UserModel).filter(UserModel.id == user_id).first()
        if not user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="who are u again?")

        return user
    except:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="either invalid token or ur time's up nig..")

def delete_user(db:Session, user:UserModel):
    user_to_go = db.query(UserModel).get(user.id)
    db.delete(user_to_go)
    db.commit()
    return {"message":"user deleted sucess"}