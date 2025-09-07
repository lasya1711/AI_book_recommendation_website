from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from models import user as models
from database import get_db
import bcrypt
# import jwt
from jwt import encode

import os
from dotenv import load_dotenv

dotenv_path = os.path.join(os.path.dirname(__file__), "..", ".env")
load_dotenv(dotenv_path)
router = APIRouter()
JWT_SECRET=os.getenv("JWT_SECRET_KEY")
# print(os.getenv("JWT_SECRET_KEY"))

# Define Pydantic model for request body
class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str

class LoginRequest(BaseModel):
    email: str
    password: str

def hash_password(password: str):
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed_password: str):
    return bcrypt.checkpw(password.encode("utf-8"), hashed_password.encode("utf-8"))

@router.post("/register")
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.email == request.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    user = models.User(email=request.email, hashed_password=hash_password(request.password), name=request.name)
    db.add(user)
    db.commit()
    return {"message": "User registered successfully"}

@router.post("/login")
def login(request: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == request.email).first()
    if not user or not verify_password(request.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = encode({"email": user.email}, str(JWT_SECRET), algorithm="HS256")
    
    print(f"Generated Token: {token}")  # Debugging

    return {"token": token}

# from fastapi import APIRouter, Depends, HTTPException
# from sqlalchemy.orm import Session
# from models import user as models
# from database import get_db
# import bcrypt
# import jwt
# import os
# from dotenv import load_dotenv

# load_dotenv()
# router = APIRouter()
# JWT_SECRET = os.getenv("JWT_SECRET_KEY")

# def hash_password(password: str):
#     return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode()

# def verify_password(password: str, hashed_password: str):
#     return bcrypt.checkpw(password.encode("utf-8"), hashed_password.encode("utf-8"))

# @router.post("/register")
# def register(email: str, password: str, name: str, db: Session = Depends(get_db)):
#     existing_user = db.query(models.User).filter(models.User.email == email).first()
#     if existing_user:
#         raise HTTPException(status_code=400, detail="Email already registered")

#     user = models.User(email=email, hashed_password=hash_password(password), name=name)
#     db.add(user)
#     db.commit()
#     return {"message": "User registered successfully"}

# @router.post("/login")
# def login(email: str, password: str, db: Session = Depends(get_db)):
#     user = db.query(models.User).filter(models.User.email == email).first()
#     if not user or not verify_password(password, user.hashed_password):
#         raise HTTPException(status_code=401, detail="Invalid credentials")

#     token = jwt.encode({"email": user.email}, JWT_SECRET, algorithm="HS256")
#     return {"token": token}
