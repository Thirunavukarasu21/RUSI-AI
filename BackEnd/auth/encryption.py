import os
import base64
from Crypto.Cipher import AES
from Crypto.Random import get_random_bytes
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Fetch the AES secret key (must be 32 bytes for AES-256)
AES_SECRET = os.getenv("AES_SECRET").encode('utf-8')
if len(AES_SECRET) != 32:
    raise ValueError("AES_SECRET must be 32 bytes long")

def encrypt_password(password: str) -> str:
    """Encrypts a password using AES-256 GCM mode."""
    # The random nonce is generated automatically by the cipher
    cipher = AES.new(AES_SECRET, AES.MODE_GCM)
    
    # --- The incorrect 'header' logic has been removed from here ---
    
    ciphertext, tag = cipher.encrypt_and_digest(password.encode('utf-8'))
    
    # Combine nonce, tag, and ciphertext into a single base64 string
    encrypted_payload = base64.b64encode(cipher.nonce + tag + ciphertext).decode('utf-8')
    return encrypted_payload

def check_password(stored_password: str, provided_password: str) -> bool:
    """Checks if the provided password matches the stored encrypted one."""
    try:
        decoded_payload = base64.b64decode(stored_password)
        
        # Extract nonce, tag, and ciphertext
        nonce = decoded_payload[:16]
        tag = decoded_payload[16:32]
        ciphertext = decoded_payload[32:]
        
        # Create a new cipher object with the original nonce to decrypt
        cipher = AES.new(AES_SECRET, AES.MODE_GCM, nonce=nonce)
        
        # --- The incorrect 'header' logic has been removed from here ---

        # Decrypt and verify the password using the tag
        decrypted_password = cipher.decrypt_and_verify(ciphertext, tag).decode('utf-8')
        
        return decrypted_password == provided_password
    except (ValueError, KeyError):
        # This will catch any errors during decoding or decryption, including a failed tag check
        return False