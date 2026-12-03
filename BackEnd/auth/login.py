from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel

from db.database import get_user
from auth.encryption import check_password
from auth.token import create_access_token

router = APIRouter()

class Token(BaseModel):
    access_token: str
    token_type: str

class UserLogin(BaseModel):
    username: str
    password: str

@router.post("/login", response_model=Token)
async def login_for_access_token(form_data: UserLogin):
    """
    Handles user login, verifies credentials, and returns a JWT.
    """
    user = get_user(form_data.username)
    
    # Check if user exists and password is correct
    if not user or not check_password(user["password"], form_data.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create a JWT for the user
    access_token = create_access_token(data={"sub": user["username"]})
    
    return {"access_token": access_token, "token_type": "bearer"}
