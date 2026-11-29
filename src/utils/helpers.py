
from src.users.models import UserModel
from sqlalchemy.orm import Session
from fastapi import HTTPException, status, Request, Depends
import jwt
from src.utils.settings import settings
from jwt.exceptions import InvalidTokenError
from src.utils.db import get_db



def is_authenticated(request:Request, db :Session = Depends(get_db)):
    try: 
        token = request.headers.get("authorization")
        token = token.split(" ")[-1]

        data = jwt.decode(token,settings.SECRET_KEY, settings.ALGORITHM )

        user_id = data.get("_id")
    
        user = db.query(UserModel).filter(UserModel.id == user_id).first()
        if not user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="who are u again?")

        return user
    except:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="either invalid token or ur time's up nig..")