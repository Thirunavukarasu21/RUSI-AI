import os
import json
import base64
import io
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from fastapi.concurrency import run_in_threadpool
import httpx
from dotenv import load_dotenv
from PIL import Image
import google.generativeai as genai

from auth.token import verify_token
from db.database import add_ingredients_to_user

# Load environment variables
load_dotenv()
router = APIRouter()

# --- Switched to the official google-genai library ---
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY not found in environment variables.")
genai.configure(api_key=GEMINI_API_KEY)


@router.post("/process-image", status_code=status.HTTP_200_OK)
async def process_ingredient_image(
    current_user: str = Depends(verify_token),
    file: UploadFile = File(...)
):
    """
    Receives an image, sends it to the Google Gemini API using the official Python SDK,
    and updates the user's pantry in MongoDB.
    """
    # 1. Read image bytes and open with Pillow
    try:
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image file provided.")

    # 2. Define the prompt for the Gemini model
    prompt = """
    You are an expert kitchen inventory assistant. Analyze the provided image of groceries or a grocery bill.
    Identify each food item and its quantity.
    Respond ONLY with a valid JSON array of objects. Do not include any text, markdown formatting (like ```json), or explanations before or after the JSON array.
    Each object must have two keys: "name" (string) and "quantity" (string).
    For example: [{"name": "Tomatoes", "quantity": "500g"}, {"name": "Onion", "quantity": "2 large"}]
    If you cannot identify any items, return an empty array [].
    """

    # 3. Instantiate the model and prepare the request
    model = genai.GenerativeModel('models/gemma-3-4b-it')
    request_contents = [prompt, image]

    # 4. Send the request to the Gemini model
    try:
        # The genai library is synchronous, so we run it in a threadpool
        # to avoid blocking the FastAPI async event loop.
        response = await run_in_threadpool(model.generate_content, request_contents)
    except Exception as e:
        print(f"Error communicating with Gemini API: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"An error occurred while communicating with the Google AI service."
        )

    # 5. Parse the response and update the database
    try:
        content = response.text
        
        # Clean the content to ensure it's valid JSON
        json_content_start = content.find('[')
        json_content_end = content.rfind(']') + 1
        if json_content_start == -1 or json_content_end == 0:
            raise ValueError("No JSON array found in the response.")
        
        json_content = content[json_content_start:json_content_end]
        ingredients = json.loads(json_content)

        if not isinstance(ingredients, list):
             raise ValueError("AI model did not return a valid list.")

        processed_ingredients = []
        for item in ingredients:
            if item.get("name") and item.get("quantity"):
                processed_ingredients.append({
                    "name": item.get("name"),
                    "quantity": item.get("quantity"),
                    "category": "other"
                })

        if processed_ingredients:
            update_result = add_ingredients_to_user(current_user, processed_ingredients)
            if update_result and update_result['modified_count'] > 0:
                return {"message": f"{len(processed_ingredients)} ingredients added successfully."}
            else:
                 return {"message": "Ingredients processed, but pantry was not modified (perhaps items already exist)."}
        else:
            return {"message": "No new ingredients were identified in the image."}

    except (json.JSONDecodeError, KeyError, IndexError, ValueError) as e:
        print(f"Error parsing Gemini API response: {e}")
        print(f"Raw response content from AI: {content}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to parse the response from the AI model. Please try again."
        )

