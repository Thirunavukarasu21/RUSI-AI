from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
import datetime

from db.database import create_user, get_user
from auth.encryption import encrypt_password
from auth.token import create_access_token
# --- CHANGE IS HERE ---
from auth.otp import generate_otp, send_otp_sms, is_otp_valid
from utils.phone_validation import standardize_to_e164

router = APIRouter()

# In-memory storage for OTPs. For production, consider using Redis.
otp_storage = {}

class UserCreateRequest(BaseModel):
    fullName: str
    username: str
    phoneNumber: str
    password: str

class VerifyOtpAndSignupRequest(BaseModel):
    phoneNumber: str
    otp: str

class Token(BaseModel):
    access_token: str
    token_type: str

@router.post("/send-otp", status_code=status.HTTP_200_OK)
async def request_otp(user_data: UserCreateRequest):
    """
    Validates user data, checks for existing users, generates and sends OTP.
    """
    try:
        standardized_phone = standardize_to_e164(user_data.phoneNumber)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    if get_user(standardized_phone) or get_user(user_data.username):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="User with this phone number or username already exists",
        )
    
    otp = generate_otp()
    
    try:
        send_otp_sms(standardized_phone, otp)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to send OTP. Please check the phone number and try again."
        )

    otp_storage[standardized_phone] = {
        "otp": otp,
        "data": user_data.dict(),
        "timestamp": datetime.datetime.utcnow() # Using UTC for consistency
    }
    
    return {"message": f"OTP sent to {standardized_phone}"}

@router.post("/verify-otp-and-signup", response_model=Token, status_code=status.HTTP_201_CREATED)
async def verify_and_signup(request: VerifyOtpAndSignupRequest):
    """
    Verifies the OTP and creates the user account if valid.
    """
    try:
        standardized_phone = standardize_to_e164(request.phoneNumber)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    stored_info = otp_storage.get(standardized_phone)

    if not stored_info:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="OTP not requested. Please try again.")

    # --- LOGIC CHANGE IS HERE ---
    # Check if the OTP is NOT valid (i.e., it has expired)
    # Your is_otp_valid function uses local time, we'll adapt by passing the stored UTC time.
    # Note: It's best practice for both functions to use utcnow().
    if not is_otp_valid(stored_info["timestamp"]):
        otp_storage.pop(standardized_phone, None)
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="OTP has expired.")
        
    if stored_info["otp"] != request.otp:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid OTP.")

    user_data = stored_info["data"]
    encrypted_password = encrypt_password(user_data["password"])
    
    new_user = {
        "fullName": user_data["fullName"],
        "username": user_data["username"],
        "phoneNumber": standardized_phone,
        "password": encrypted_password,
        "createdAt": datetime.datetime.utcnow()
    }
    
    create_user(new_user)
    
    otp_storage.pop(standardized_phone, None)
    
    access_token = create_access_token(data={"sub": user_data["username"]})
    return {"access_token": access_token, "token_type": "bearer"}
