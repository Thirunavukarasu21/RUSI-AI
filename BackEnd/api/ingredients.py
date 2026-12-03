from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import List, Optional

from auth.token import verify_token
from db.database import (
    add_ingredients_to_user, 
    get_user_ingredients, 
    delete_user_ingredients,
    update_user_ingredient
)

router = APIRouter()

class Ingredient(BaseModel):
    name: str
    quantity: str
    category: str = "other"
    used: bool = False

class IngredientDeleteRequest(BaseModel):
    names: List[str]

class IngredientUpdateRequest(BaseModel):
    quantity: Optional[str] = None
    used: Optional[bool] = None

@router.get("/ingredients", response_model=List[Ingredient])
async def list_user_ingredients(current_user: str = Depends(verify_token)):
    """Fetches and returns the list of ingredients for the authenticated user."""
    ingredients = get_user_ingredients(current_user)
    return ingredients

@router.post("/ingredients", status_code=status.HTTP_201_CREATED)
async def add_manual_ingredient(
    ingredient: Ingredient,
    current_user: str = Depends(verify_token)
):
    """Adds a single manually entered ingredient to the user's pantry."""
    update_result = add_ingredients_to_user(current_user, [ingredient.dict()])
    
    if update_result and update_result["modified_count"] > 0:
        return {"message": f"Ingredient '{ingredient.name}' added successfully."}
    elif update_result and update_result["matched_count"] == 1:
        return {"message": "Pantry was not modified (ingredient may already exist)."}
    else:
        raise HTTPException(status_code=404, detail="User not found.")

@router.delete("/ingredients", status_code=status.HTTP_200_OK)
async def remove_user_ingredients(
    request: IngredientDeleteRequest,
    current_user: str = Depends(verify_token)
):
    """Removes one or more ingredients from the user's pantry by name."""
    if not request.names:
        raise HTTPException(status_code=400, detail="No ingredient names provided for deletion.")

    print(f"Attempting to delete ingredients: {request.names} for user: {current_user}")
    update_result = delete_user_ingredients(current_user, request.names)
    print(f"Delete operation result: {update_result}")

    if update_result and update_result.modified_count > 0:
        return {"message": f"{update_result.modified_count} ingredient(s) removed successfully."}
    raise HTTPException(status_code=404, detail="No matching ingredients found to remove or user not found.")


@router.put("/ingredients/{ingredient_name}", status_code=status.HTTP_200_OK)
async def update_ingredient(
    ingredient_name: str,
    update_data: IngredientUpdateRequest,
    current_user: str = Depends(verify_token)
):
    """Updates an ingredient's properties (e.g., quantity or used status)."""
    # .dict(exclude_unset=True) ensures we only update fields that were actually sent in the request
    updates = update_data.dict(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No update data provided.")

    update_result = update_user_ingredient(current_user, ingredient_name, updates)

    if update_result and update_result.modified_count > 0:
        return {"message": f"Ingredient '{ingredient_name}' updated successfully."}
    elif update_result and update_result.matched_count == 1:
        return {"message": "Ingredient data was the same, no changes made."}
    else:
        raise HTTPException(status_code=404, detail="Ingredient not found in pantry.")