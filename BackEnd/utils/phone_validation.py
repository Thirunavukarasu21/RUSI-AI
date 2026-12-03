import re
from phonenumbers import parse, format_number, is_valid_number, PhoneNumberFormat

def is_valid_indian_number(phone: str) -> bool:
    """Validate if the number is a valid Indian mobile number using a robust library."""
    try:
        parsed_number = parse(phone, "IN")
        return is_valid_number(parsed_number)
    except Exception:
        return False

def standardize_to_e164(phone: str) -> str:
    """Standardize a phone number to E.164 format."""
    if not is_valid_indian_number(phone):
        raise ValueError("Invalid Indian mobile number")
    
    try:
        parsed_number = parse(phone, "IN")
        return format_number(parsed_number, PhoneNumberFormat.E164)
    except Exception as e:
        raise ValueError("Could not format phone number") from e