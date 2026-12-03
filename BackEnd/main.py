from fastapi import FastAPI, File, UploadFile, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

class VideoQueryRequest(BaseModel):
    userQuery: str
    videoUnderstanding: str

class TextRequest(BaseModel):
    text: str
from ai.ttls import speech_to_text, text_to_speech
from ai.base_model import get_model_response
from ai.recommendation import generate_recommendations
from fastapi.responses import Response
import uvicorn

# Import all the necessary routers
from auth import signup, login
from api import camera, ingredients  # <-- Added 'ingredients' import
from db.database import get_user_profile
from auth.token import verify_token
from generate_recipe import router as generate_recipe_router

app = FastAPI()

@app.get("/api/user/profile", tags=["Users"])
async def read_user_profile(current_user: str = Depends(verify_token)):
    """An example of a protected route that requires a valid JWT."""
    user_profile = get_user_profile(current_user)
    if user_profile:
        return user_profile
    raise HTTPException(status_code=404, detail="User not found")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Or specify your frontend URL for better security
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all the routers in the application
app.include_router(signup.router, prefix="/auth", tags=["Authentication"])
app.include_router(login.router, prefix="/auth", tags=["Authentication"])
app.include_router(camera.router, prefix="/api", tags=["API"])
app.include_router(ingredients.router, prefix="/api", tags=["API"]) # <-- Included the new ingredients router
app.include_router(generate_recipe_router, prefix="/api", tags=["API"])

@app.post("/ai/ttls")
async def ai_stt(file: UploadFile = File(...)):
    result = speech_to_text(file)
    return {"text": result["transcript"]}

@app.post("/speech-to-text")
async def stt(file: UploadFile = File(...)):
    # ... (existing code)
    result = speech_to_text(file)
    return {"text": result["transcript"]}

@app.post("/get-response")
async def get_response_from_model(request: TextRequest):
    # ... (existing code)
    result = get_model_response(request.text)
    return result

@app.post("/ai/text-to-speech")
async def ai_tts(request: TextRequest):
    audio_content = text_to_speech(request.text)
    return Response(content=audio_content, media_type="audio/wav")

@app.post("/text-to-speech")
async def tts(request: TextRequest):
    # ... (existing code)
    audio_content = text_to_speech(request.text)
    return Response(content=audio_content, media_type="audio/wav")

# A protected endpoint to verify the token
@app.get("/users/me", tags=["Users"])
async def read_users_me(current_user: str = Depends(verify_token)):
    """An example of a protected route that requires a valid JWT."""
    return {"username": current_user}

@app.get("/ai/recommendations", tags=["AI"])
async def get_recommendations(current_user: str = Depends(verify_token)):
    user_id = current_user  # The user_id is returned from verify_token
    recommendations = generate_recommendations(user_id)
    return recommendations

@app.post("/video-query")
async def video_query(request: VideoQueryRequest):
    prompt = f"User query: {request.userQuery}\n\nVideo context: {request.videoUnderstanding}"
    result = get_model_response(prompt)
    return {"response": result["choices"][0]["message"]["content"]}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=5000)