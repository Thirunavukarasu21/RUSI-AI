import os
import requests
from dotenv import load_dotenv
import speech_recognition as sr
import base64

load_dotenv()

SARVAM_API_KEY = os.getenv("SARVAM_API_KEY")

def speech_to_text(audio_file):
    url = "https://api.sarvam.ai/speech-to-text"
    headers = {
        "api-subscription-key": SARVAM_API_KEY,
    }
    files = {
        "file": (audio_file.filename, audio_file.file, audio_file.content_type),
        "model": (None, "saarika:v2.5"),
        "language_code": (None, "en-IN"),
    }
    response = requests.post(url, headers=headers, files=files)
    
    print("Sarvam API Status Code:", response.status_code)
    try:
        response_json = response.json()
        print("Sarvam API Response:", response_json)
        return response_json
    except requests.exceptions.JSONDecodeError:
        print("Sarvam API Response (not JSON):", response.text)
        return {"error": "Failed to decode JSON from Sarvam API"}

def speech_to_text_google(audio_file_path):
    """Convert speech to text using Google Speech Recognition"""
    recognizer = sr.Recognizer()
    
    with sr.AudioFile(audio_file_path) as source:
        audio_data = recognizer.record(source)
        
        try:
            text = recognizer.recognize_google(audio_data)
            return text
        except sr.UnknownValueError:
            return "Could not understand the audio"
        except sr.RequestError as e:
            return f"Error with speech recognition service: {e}"

def text_to_speech(text):
    url = "https://api.sarvam.ai/text-to-speech"
    headers = {
        "api-subscription-key": SARVAM_API_KEY,
        "content-type": "application/json",
    }
    data = {
        ##"target_language_code": "en-IN",
        "speaker": "anushka",
        "pitch": 0,
        "pace": 1,
        "loudness": 1,
        "speech_sample_rate": 22050,
        "enable_preprocessing": True,
        "model": "bulbul:v2",
        "text": text,
    }
    response = requests.post(url, headers=headers, json=data)
    
    print("Sarvam TTS API Content-Type:", response.headers.get('Content-Type'))
    
    if response.headers.get('Content-Type') == 'application/json':
        response_json = response.json()
        if 'audios' in response_json and len(response_json['audios']) > 0:
            # Decode the base64 audio content
            audio_base64 = response_json['audios'][0]
            audio_bytes = base64.b64decode(audio_base64)
            print("Sarvam TTS API Content (first 100 bytes of decoded audio):", audio_bytes[:100])
            return audio_bytes
        else:
            print("Sarvam TTS API Error: 'audios' key not found in JSON response or is empty.")
            return b"" # Return empty bytes if no audio
    else:
        # Fallback for raw audio response
        print("Sarvam TTS API Content (first 100 bytes):", response.content[:100])
        return response.content
