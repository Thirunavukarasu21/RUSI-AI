export interface Meal {
  id: string;
  day_of_week: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner';
  meal_name: string;
  description?: string;
  created_at: string;
  updated_at?: string;
}

export interface ShoppingList {
  id: string;
  name: string;
  created_at: string;
  updated_at?: string;
}

export interface ShoppingItem {
  id: string;
  list_id: string;
  item_name: string;
  quantity?: string;
  checked: boolean;
  created_at: string;
  updated_at?: string;
}

export interface Ingredient {
  id: string;
  name: string;
  quantity?: string;
  unit?: string;
  category: 'vegetables' | 'fruits' | 'spices' | 'dairy' | 'protein' | 'grains' | 'other';
  expiration_date?: string;
  used?: boolean;
  created_at: string;
  updated_at?: string;
}

const STORAGE_KEYS = {
  MEALS: 'localdb:meals',
  LISTS: 'localdb:shopping_lists',
  ITEMS: 'localdb:shopping_items',
  INGREDIENTS: 'localdb:ingredients'
};

const read = <T,>(key: string): T[] => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch (e) {
    console.error('localDb read error', e);
    return [];
  }
};

const write = <T,>(key: string, data: T[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('localDb write error', e);
  }
};

const id = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,9)}`;

// Meals
export const getMeals = async (): Promise<Meal[]> => {
  const meals = read<Meal>(STORAGE_KEYS.MEALS);
  return meals.sort((a, b) => a.created_at.localeCompare(b.created_at));
};

export const addMeal = async (data: Omit<Meal, 'id' | 'created_at' | 'updated_at'>): Promise<Meal> => {
  const meals = read<Meal>(STORAGE_KEYS.MEALS);
  const newMeal: Meal = { id: id(), ...data, created_at: new Date().toISOString() };
  meals.push(newMeal);
  write(STORAGE_KEYS.MEALS, meals);
  return newMeal;
};

export const updateMeal = async (mealId: string, updates: Partial<Meal>): Promise<Meal | null> => {
  const meals = read<Meal>(STORAGE_KEYS.MEALS);
  const idx = meals.findIndex(m => m.id === mealId);
  if (idx === -1) return null;
  meals[idx] = { ...meals[idx], ...updates, updated_at: new Date().toISOString() };
  write(STORAGE_KEYS.MEALS, meals);
  return meals[idx];
};

export const deleteMeal = async (mealId: string): Promise<boolean> => {
  const meals = read<Meal>(STORAGE_KEYS.MEALS);
  const filtered = meals.filter(m => m.id !== mealId);
  write(STORAGE_KEYS.MEALS, filtered);
  return true;
};

// Shopping lists
export const getLists = async (): Promise<ShoppingList[]> => {
  const lists = read<ShoppingList>(STORAGE_KEYS.LISTS);
  return lists.sort((a, b) => b.created_at.localeCompare(a.created_at));
};

export const addList = async (name: string): Promise<ShoppingList> => {
  const lists = read<ShoppingList>(STORAGE_KEYS.LISTS);
  const newList: ShoppingList = { id: id(), name, created_at: new Date().toISOString() };
  lists.push(newList);
  write(STORAGE_KEYS.LISTS, lists);
  return newList;
};

export const updateList = async (listId: string, updates: Partial<ShoppingList>): Promise<ShoppingList | null> => {
  const lists = read<ShoppingList>(STORAGE_KEYS.LISTS);
  const idx = lists.findIndex(l => l.id === listId);
  if (idx === -1) return null;
  lists[idx] = { ...lists[idx], ...updates, updated_at: new Date().toISOString() };
  write(STORAGE_KEYS.LISTS, lists);
  return lists[idx];
};

export const deleteList = async (listId: string): Promise<boolean> => {
  const lists = read<ShoppingList>(STORAGE_KEYS.LISTS);
  const filtered = lists.filter(l => l.id !== listId);
  write(STORAGE_KEYS.LISTS, filtered);

  // also remove items for that list
  const items = read<ShoppingItem>(STORAGE_KEYS.ITEMS);
  const filteredItems = items.filter(i => i.list_id !== listId);
  write(STORAGE_KEYS.ITEMS, filteredItems);

  return true;
};

// Shopping items
export const getItems = async (listId: string): Promise<ShoppingItem[]> => {
  const items = read<ShoppingItem>(STORAGE_KEYS.ITEMS);
  return items.filter(i => i.list_id === listId).sort((a, b) => a.created_at.localeCompare(b.created_at));
};

export const addItem = async (listId: string, data: Omit<ShoppingItem, 'id' | 'list_id' | 'checked' | 'created_at' | 'updated_at'>): Promise<ShoppingItem> => {
  const items = read<ShoppingItem>(STORAGE_KEYS.ITEMS);
  const newItem: ShoppingItem = { id: id(), list_id: listId, item_name: data.item_name, quantity: data.quantity || '', checked: false, created_at: new Date().toISOString() };
  items.push(newItem);
  write(STORAGE_KEYS.ITEMS, items);
  return newItem;
};

export const updateItem = async (itemId: string, updates: Partial<ShoppingItem>): Promise<ShoppingItem | null> => {
  const items = read<ShoppingItem>(STORAGE_KEYS.ITEMS);
  const idx = items.findIndex(i => i.id === itemId);
  if (idx === -1) return null;
  items[idx] = { ...items[idx], ...updates, updated_at: new Date().toISOString() };
  write(STORAGE_KEYS.ITEMS, items);
  return items[idx];
};

export const deleteItem = async (itemId: string): Promise<boolean> => {
  const items = read<ShoppingItem>(STORAGE_KEYS.ITEMS);
  const filtered = items.filter(i => i.id !== itemId);
  write(STORAGE_KEYS.ITEMS, filtered);
  return true;
};

export const toggleItemChecked = async (itemId: string): Promise<ShoppingItem | null> => {
  const items = read<ShoppingItem>(STORAGE_KEYS.ITEMS);
  const idx = items.findIndex(i => i.id === itemId);
  if (idx === -1) return null;
  items[idx].checked = !items[idx].checked;
  items[idx].updated_at = new Date().toISOString();
  write(STORAGE_KEYS.ITEMS, items);
  return items[idx];
};

export const getIngredients = async (): Promise<Ingredient[]> => {
  const ingredients = read<Ingredient>(STORAGE_KEYS.INGREDIENTS);
  return ingredients.sort((a, b) => a.created_at.localeCompare(b.created_at));
};

export const addIngredient = async (data: Omit<Ingredient, 'id' | 'created_at' | 'updated_at'>): Promise<Ingredient> => {
  const ingredients = read<Ingredient>(STORAGE_KEYS.INGREDIENTS);
  const newIngredient: Ingredient = { id: id(), ...data, created_at: new Date().toISOString() };
  ingredients.push(newIngredient);
  write(STORAGE_KEYS.INGREDIENTS, ingredients);
  return newIngredient;
};

export const updateIngredient = async (ingredientId: string, updates: Partial<Ingredient>): Promise<Ingredient | null> => {
  const ingredients = read<Ingredient>(STORAGE_KEYS.INGREDIENTS);
  const idx = ingredients.findIndex(i => i.id === ingredientId);
  if (idx === -1) return null;
  ingredients[idx] = { ...ingredients[idx], ...updates, updated_at: new Date().toISOString() };
  write(STORAGE_KEYS.INGREDIENTS, ingredients);
  return ingredients[idx];
};

export const deleteIngredient = async (ingredientId: string): Promise<boolean> => {
  const ingredients = read<Ingredient>(STORAGE_KEYS.INGREDIENTS);
  const filtered = ingredients.filter(i => i.id !== ingredientId);
  write(STORAGE_KEYS.INGREDIENTS, filtered);
  return true;
};
