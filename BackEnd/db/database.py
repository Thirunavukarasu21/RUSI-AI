import os
from pymongo import MongoClient
from dotenv import load_dotenv
from typing import List, Dict, Any

# Load environment variables from .env file
load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
client = MongoClient(MONGO_URI)
db = client.user_database

user_collection = db.users

def get_user(identifier: str):
    """Finds a user by their username or phone number."""
    return user_collection.find_one({"$or": [{"username": identifier}, {"phoneNumber": identifier}]})

def get_user_profile(username: str):
    """Finds a user by their username and returns their profile details."""
    return user_collection.find_one({"username": username}, {"fullName": 1, "_id": 0})

def create_user(user_data: dict):
    """Inserts a new user into the database."""
    return user_collection.insert_one(user_data)

def add_ingredients_to_user(username: str, ingredients: List[dict]):
    """Adds a list of ingredient objects to a user's document, avoiding duplicates by name."""
    if not ingredients:
        return None
    # Use a loop to check for existence before adding to avoid duplicates
    # This is more explicit than using $addToSet when your uniqueness constraint is on a sub-field
    modified_count = 0
    for ingredient in ingredients:
        result = user_collection.update_one(
            {"username": username, "ingredients.name": {"$ne": ingredient['name']}},
            {"$push": {"ingredients": ingredient}}
        )
        modified_count += result.modified_count
    return {"modified_count": modified_count, "matched_count": 1}


def get_user_ingredients(username: str) -> List[dict]:
    """Fetches the ingredients list for a specific user."""
    user = user_collection.find_one({"username": username}, {"ingredients": 1, "_id": 0})
    if user and "ingredients" in user:
        return user.get("ingredients", [])
    return []

def delete_user_ingredients(username: str, ingredient_names: List[str]):
    """Removes ingredients from a user's document by their name."""
    if not ingredient_names:
        return None
    # Use $pull to remove items from the array that match the condition
    return user_collection.update_one(
        {"username": username},
        {"$pull": {"ingredients": {"name": {"$in": ingredient_names}}}}
    )

def update_user_ingredient(username: str, ingredient_name: str, updates: Dict[str, Any]):
    """Updates a single ingredient's fields (e.g., quantity, used) for a user."""
    if not updates:
        return None
    
    # Create the update document for the fields inside the matched array element
    update_fields = {f"ingredients.$[elem].{key}": value for key, value in updates.items()}
    
    return user_collection.update_one(
        {"username": username},
        {"$set": update_fields},
        array_filters=[{"elem.name": ingredient_name}]
    )