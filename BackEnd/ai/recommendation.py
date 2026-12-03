import os
import requests
import json
from dotenv import load_dotenv
from bson import ObjectId

from ai.base_model import get_model_response
from db.database import get_user_ingredients

load_dotenv()

UNSPLASH_API = os.getenv("UNSPLASH_API")

def get_recipe_image(query):
    if not UNSPLASH_API:
        return "https://images.pexels.com/photos/1640774/pexels-photo-1640774.jpeg?auto=compress&cs=tinysrgb&w=1200"
    
    url = f"https://api.unsplash.com/search/photos?query={query}&per_page=1&order_by=relevant"
    headers = {
        "Accept-Version": "v1",
        "Authorization": f"Client-ID {UNSPLASH_API}"
    }
    try:
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        data = response.json()
        if data["results"]:
            return data["results"][0]["urls"]["regular"]
    except requests.exceptions.RequestException as e:
        print(f"Error fetching image from Unsplash: {e}")
    
    return "https://images.pexels.com/photos/1640774/pexels-photo-1640774.jpeg?auto=compress&cs=tinysrgb&w=1200"

def generate_recommendations(username):
    ingredients = get_user_ingredients(username)
    if not ingredients:
        return []

    prompt = f"""Based on the ingredients: {', '.join([i['name'] for i in ingredients])}, suggest three recipes. I want three recipes. 
    Return the response as a JSON object with a key "recipes" which is a list of recipes.
    Each recipe object should have the following keys: "title", "cookTime", "rating", "difficulty", "category".
    Example:
    {{
        "recipes": [
            {{
                "title": "Spicy Chicken Curry",
                "cookTime": "45 min",
                "rating": 4.5,
                "difficulty": "Medium",
                "category": "North Indian"
            }},
            {{
                "title": "Tomato Soup",
                "cookTime": "25 min",
                "rating": 4.2,
                "difficulty": "Easy",
                "category": "Soup"
            }}
        ]
    }}
    """

    response = get_model_response(prompt)
    
    try:
        suggestions = json.loads(response["choices"][0]["message"]["content"])
    except (json.JSONDecodeError, KeyError, IndexError):
        return []

    recommendations = []
    for suggestion in suggestions.get("recipes", [])[:2]:
        recipe_image = get_recipe_image(suggestion.get("title"))
        recommendations.append({
            "id": str(ObjectId()),
            "title": suggestion.get("title"),
            "image": recipe_image,
            "cookTime": suggestion.get("cookTime"),
            "rating": suggestion.get("rating"),
            "difficulty": suggestion.get("difficulty"),
            "category": suggestion.get("category"),
            "isAISuggested": True
        })
        
    return recommendations

