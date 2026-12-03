import os
import requests
from dotenv import load_dotenv

load_dotenv()

SARVAM_API_KEY = os.getenv("SARVAM_API_KEY")
VIDEO_MODEL_URL = os.getenv("VIDEO_MODEL_URL")

def get_video_understanding():
    if not VIDEO_MODEL_URL:
        return None
    try:
        response = requests.get(VIDEO_MODEL_URL)
        response.raise_for_status()
        return response.json().get("description")
    except requests.exceptions.RequestException as e:
        print(f"Error fetching video understanding: {e}")
        return None

def get_model_response(text):
    video_understanding = get_video_understanding()
    if video_understanding:
        text = f"{text}\n\nVideo context: {video_understanding}"

    url = "https://api.sarvam.ai/v1/chat/completions"
    headers = {
        "api-subscription-key": SARVAM_API_KEY,
        "content-type": "application/json",
    }
    data = {
        "model": "sarvam-m",
        "messages": [
            {
                "role": "system",
                "content": "You are a helpful assistant. Respond to the user in the same language they are using."
            },
            {
                "role": "user",
                "content": text,
            }
        ],
        "temperature": 0.7,
        "top_p": 0.95,
        "max_tokens": 1024,
    }
    response = requests.post(url, headers=headers, json=data)
    
    print("Sarvam Chat API Status Code:", response.status_code)
    try:
        response_json = response.json()
        print("Sarvam Chat API Response:", response_json)
        return response_json
    except requests.exceptions.JSONDecodeError:
        print("Sarvam Chat API Response (not JSON):", response.text)
        return {"error": "Failed to decode JSON from Sarvam Chat API"}
