import os
import random
import datetime
from dotenv import load_dotenv
from twilio.rest import Client
from twilio.base.exceptions import TwilioRestException
from phonenumbers import parse, format_number, PhoneNumberFormat

load_dotenv()

TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER")
OTP_TIME_MINUTES = int(os.getenv("OTP_TIME_MINUTES", 10))

twilio_client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)

def generate_otp() -> str:
    """Generate a 4-digit OTP"""
    otp = str(random.randint(1000, 9999))
    print(f"Generated OTP: {otp}")  # Debug log
    return otp.zfill(4)  # Ensure 4 digits with leading zeros

def format_phone_number(phone_number: str) -> str:
    """Format phone number to E.164 format"""
    try:
        formatted = standardize_phone_number(phone_number)
        print(f"Formatted phone number: {formatted}")  # Debug log
        return formatted
    except Exception as e:
        print(f"Phone formatting error: {e}")
        raise

def send_otp_sms(to_phone_number: str, otp: str):
    try:
        formatted_number = format_phone_number(to_phone_number)
        print(f"Sending OTP {otp} to {formatted_number}")  # Debug log
        message = twilio_client.messages.create(
            body=f"Your Krishi Mithram verification code is: {otp}",
            from_=TWILIO_PHONE_NUMBER,
            to=formatted_number
        )
        print(f"SMS sent successfully: {message.sid}")  # Debug log
        return message.sid
    except Exception as e:
        print(f"SMS sending error: {e}")
        raise

def is_otp_valid(otp_timestamp: datetime.datetime) -> bool:
    """Check if OTP is still valid based on timestamp"""
    if not isinstance(otp_timestamp, datetime.datetime):
        otp_timestamp = datetime.datetime.fromisoformat(str(otp_timestamp))
    
    # --- FIX: Changed now() to utcnow() to match the stored timestamp's timezone ---
    current_time = datetime.datetime.utcnow()
    expiration_time = otp_timestamp + datetime.timedelta(minutes=OTP_TIME_MINUTES)
    
    # Log time comparisons for debugging
    print(f"Current time (UTC): {current_time}")
    print(f"OTP timestamp (UTC): {otp_timestamp}")
    print(f"Expiration time (UTC): {expiration_time}")
    
    return current_time < expiration_time

def standardize_phone_number(phone_number: str) -> str:
    """Standardize phone number to E.164 format"""
    try:
        # Parse the phone number, assuming 'IN' for numbers without a country code
        parsed_number = parse(phone_number, "IN")
        
        # Format the phone number to E.164 format
        formatted_number = format_number(parsed_number, PhoneNumberFormat.E164)
        
        return formatted_number
    except Exception as e:
        print(f"Error in standardizing phone number: {e}")
        raise ValueError("Invalid phone number") from e