from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict
import json

from ai.base_model import get_model_response

router = APIRouter()

class RecipeRequest(BaseModel):
    ingredients: List[str]
    preferences: Dict[str, bool]
    allergies: Dict[str, bool]
    otherAllergyText: str

@router.post("/generate-recipe")
async def generate_recipe_endpoint(request: RecipeRequest):
    prompt = f"""
    Generate a recipe based on the following ingredients, dietary preferences, and allergies.
    
    Ingredients: {', '.join(request.ingredients)}
    
    Dietary Preferences:
    {', '.join([pref for pref, active in request.preferences.items() if active]) or 'None'}
    
    Allergies:
    {', '.join([allergy for allergy, active in request.allergies.items() if active]) or 'None'}
    Other Allergies: {request.otherAllergyText or 'None'}

    Please provide the recipe in the following JSON format:
    {{
      "title": "Recipe Title",
      "cookTime": "X mins",
      "servings": "Y servings",
      "ingredients": [
        "Ingredient 1",
        "Ingredient 2"
      ],
      "instructions": [
        "Step 1",
        "Step 2"
      ]
    }}
    
    The recipe should be creative and delicious. The instructions should be clear and easy to follow.
    Only return the JSON object, with no other text before or after it.
    """

    try:
        model_response = get_model_response(prompt)
        content = model_response['choices'][0]['message']['content']
        
        if content.startswith("```json"):
            content = content[7:-3].strip()
        
        recipe_json = json.loads(content)
        return recipe_json
    except Exception as e:
        print(f"Error processing model response: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate recipe from AI model.")
