import { ChefHat, Clock, Users, ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import axios from 'axios';

interface Ingredient {
  name: string;
  quantity: string;
  category: string;
  used: boolean;
}

interface RecipeGeneratorProps {
  onOpenVoice?: (recipeText: string) => void;
  onOpenChat?: (initialMessage: string) => void;
}

export default function RecipeGenerator({ onOpenVoice, onOpenChat }: RecipeGeneratorProps) {
  const [showRecipe, setShowRecipe] = useState(false);
  const [pantryIngredients, setPantryIngredients] = useState<Ingredient[]>([]);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pantryQuantities, setPantryQuantities] = useState<Record<string, number>>({});
  const [customIngredients, setCustomIngredients] = useState<{ id: string; name: string; qty: number }[]>([]);
  const [newCustomName, setNewCustomName] = useState('');
  const [hasSavedSelections, setHasSavedSelections] = useState(false);
  const [distinctSelectedCount, setDistinctSelectedCount] = useState(0);
  const [preferences, setPreferences] = useState({
    vegetarian: false,
    glutenFree: false,
    vegan: false,
    dairyFree: false,
  });

  const [allergies, setAllergies] = useState({
    peanuts: false,
    treeNuts: false,
    shellfish: false,
    other: false,
  });

  const [otherAllergyText, setOtherAllergyText] = useState('');
  const [generatedRecipe, setGeneratedRecipe] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateRecipe = async () => {
    const ingredients = [
      ...Object.entries(pantryQuantities).filter(([, qty]) => qty > 0).map(([name]) => name),
      ...customIngredients.filter(ci => ci.qty > 0).map(ci => ci.name)
    ];

    if (ingredients.length === 0) {
      alert("Please select at least one ingredient.");
      return;
    }

    const requestBody = {
      ingredients,
      preferences,
      allergies,
      otherAllergyText,
    };

    setIsGenerating(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/generate-recipe`, requestBody);
      setGeneratedRecipe(response.data);
      setShowRecipe(true);
    } catch (error) {
      console.error("Failed to generate recipe:", error);
      alert("Failed to generate recipe. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBack = () => {
    setShowRecipe(false);
  };

  const togglePreference = (key: keyof typeof preferences) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const toggleAllergy = (key: keyof typeof allergies) => {
    setAllergies((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Helpers for pantry picker
  const loadIngredients = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      console.error("Authentication token not found. Please log in.");
      return;
    }

    try {
      const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/ingredients`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const items: Ingredient[] = response.data;
      setPantryIngredients(items);
    } catch (error) {
      console.error("Failed to fetch ingredients:", error);
    }
  };

  useEffect(() => {
    loadIngredients();
  }, []);

  const incrementPantry = (name: string) => {
    setPantryQuantities((prev) => ({ ...prev, [name]: (prev[name] || 0) + 1 }));
  };

  const decrementPantry = (name: string) => {
    setPantryQuantities((prev) => ({ ...prev, [name]: Math.max(0, (prev[name] || 0) - 1) }));
  };

  const addCustom = () => {
    const name = newCustomName.trim();
    if (!name) return;
    setCustomIngredients((prev) => [...prev, { id: `c-${Date.now()}`, name, qty: 1 }]);
    setNewCustomName('');
  };

  const incrementCustom = (id: string) => {
    setCustomIngredients((prev) => prev.map((ci) => (ci.id === id ? { ...ci, qty: ci.qty + 1 } : ci)));
  };

  const decrementCustom = (id: string) => {
    setCustomIngredients((prev) => prev.map((ci) => (ci.id === id ? { ...ci, qty: Math.max(0, ci.qty - 1) } : ci)));
  };

  const formatUnits = (qty: number) => String(qty);

  // Keep count of distinct selected items
  useEffect(() => {
    const pantryCount = Object.values(pantryQuantities).filter((q) => (q || 0) > 0).length;
    const customCount = customIngredients.filter((ci) => ci.qty > 0).length;
    setDistinctSelectedCount(pantryCount + customCount);
    setHasSavedSelections(pantryCount + customCount > 0);
  }, [pantryQuantities, customIngredients]);

  if (showRecipe && generatedRecipe) {
    return (
      <div className="relative px-4 sm:px-6 py-6 sm:py-8 min-h-[50vh] overflow-y-auto">
        {/* Changed from solid bg-[#FF5200] to gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-300 via-rose-300 to-orange-400 rounded-2xl sm:rounded-3xl"></div>
        <button
          onClick={handleBack}
          className="relative z-10 mb-4 sm:mb-6 px-4 sm:px-5 py-2 bg-white/90 text-gray-800 hover:bg-white font-bold transition-all rounded-full shadow-lg hover:shadow-xl hover:scale-105 flex items-center gap-2 text-sm sm:text-base"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Input
        </button>
        <div className="relative z-10 max-w-2xl mx-auto bg-white/95 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-2xl p-5 sm:p-6 md:p-8">
          <div className="flex items-center gap-2 sm:gap-3 mb-5 sm:mb-6">
            <div className="p-2 sm:p-3 bg-gradient-to-br from-orange-400 to-red-400 rounded-xl sm:rounded-2xl shadow-lg">
              <ChefHat className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
              {generatedRecipe.title}
            </h2>
          </div>

          <div className="flex flex-wrap gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-yellow-400 rounded-full shadow-md">
              <Clock className="w-4 h-4 text-gray-700" />
              <span className="text-xs sm:text-sm font-semibold text-gray-700">{generatedRecipe.cookTime}</span>
            </div>
            <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-green-300 rounded-full shadow-md">
              <Users className="w-4 h-4 text-gray-700" />
              <span className="text-xs sm:text-sm font-semibold text-gray-700">{generatedRecipe.servings}</span>
            </div>
          </div>

          <div className="mb-6 sm:mb-8">
            <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
              <span className="w-1 h-5 sm:h-6 bg-orange-500 rounded-full"></span>
              Ingredients
            </h3>
            <ul className="space-y-2.5 sm:space-y-3 text-sm sm:text-base text-gray-700">
              {generatedRecipe.ingredients.map((ing: string, index: number) => (
                <li key={index} className="flex items-start group hover:translate-x-1 transition-transform">
                  <span className="text-xl sm:text-2xl mr-2 sm:mr-3">🍝</span>
                  <span>{ing}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
              <span className="w-1 h-5 sm:h-6 bg-orange-500 rounded-full"></span>
              Instructions
            </h3>
            <ol className="space-y-4 sm:space-y-5 text-sm sm:text-base text-gray-700">
              {generatedRecipe.instructions.map((step: string, index: number) => (
                <li key={index} className="flex gap-3 sm:gap-4">
                  <span className="flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-orange-400 to-red-400 text-white flex items-center justify-center font-bold text-sm sm:text-base shadow-lg">
                    {index + 1}
                  </span>
                  <p className="pt-0.5 sm:pt-1">
                    {step}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-gray-200">
            <button
              onClick={() => {
                if (onOpenVoice && generatedRecipe) {
                  const recipeText = `I'd like to talk about the recipe: ${generatedRecipe.title}.\n\nIngredients:\n${generatedRecipe.ingredients.join('\n')}\n\nInstructions:\n${generatedRecipe.instructions.map((step: string, i: number) => `${i + 1}. ${step}`).join('\n')}`;
                  onOpenVoice(recipeText);
                }
              }}
              className="flex-1 py-3 px-4 sm:px-6 bg-gradient-to-br from-orange-400 to-red-400 text-white font-semibold rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:scale-105 text-sm sm:text-base"
            >
              Switch to Voice Mode
            </button>
            <button
              onClick={() => {
                if (onOpenChat && generatedRecipe) {
                  const recipeText = `I'd like to talk about the recipe: ${generatedRecipe.title}.\n\nIngredients:\n${generatedRecipe.ingredients.join('\n')}\n\nInstructions:\n${generatedRecipe.instructions.map((step: string, i: number) => `${i + 1}. ${step}`).join('\n')}`;
                  onOpenChat(recipeText);
                }
              }}
              className="flex-1 py-3 px-4 sm:px-6 bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-800 font-semibold rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:scale-105 text-sm sm:text-base"
            >
              Continue in Text Chat
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative px-4 sm:px-6 py-8 sm:py-10 min-h-[50vh]">
      {/* Changed from solid bg-[#FF5200] to gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#FF5200] to-orange-600 rounded-2xl sm:rounded-3xl"></div>
      <div className="relative z-10 max-w-2xl mx-auto">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-6 sm:mb-8 drop-shadow-lg text-center">Create Your Recipe</h2>

        <div className="mb-5 sm:mb-6 bg-white/95 backdrop-blur-sm rounded-xl sm:rounded-2xl p-5 sm:p-6 shadow-xl">
          <label htmlFor="ingredients" className="text-sm sm:text-base font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span className="text-xl sm:text-2xl">🥗</span>
            Enter your ingredients
          </label>
          <button
            onClick={() => { setPantryQuantities({}); setCustomIngredients([]); setIsPickerOpen(true); }}
            className="w-full flex items-center justify-between px-4 py-3 sm:py-4 border-2 border-gray-200 bg-white rounded-xl hover:bg-gray-50 hover:border-green-300 transition-all text-left"
          >
            <span className="text-sm sm:text-base font-semibold text-gray-700">{hasSavedSelections ? `${distinctSelectedCount} item(s) selected` : '0 item(s) selected'}</span>
            <span className="text-xs sm:text-sm text-gray-500">Open picker</span>
          </button>

          {hasSavedSelections && (Object.entries(pantryQuantities).some(([, q]) => (q || 0) > 0) || customIngredients.some(ci => ci.qty > 0)) && (
            <div className="mt-3 sm:mt-4">
              <div className="flex flex-wrap gap-2">
                {pantryIngredients.map(ing => {
                  const q = pantryQuantities[ing.name] || 0;
                  if (q <= 0) return null;
                  return (
                    <span key={ing.name} className="px-2.5 py-1 rounded-full border-2 border-green-200 bg-green-50 text-green-800 text-xs font-bold">
                      {ing.name}
                    </span>
                  );
                })}
                {customIngredients.filter(ci => ci.qty > 0).map(ci => (
                  <span key={ci.id} className="px-2.5 py-1 rounded-full border-2 border-yellow-200 bg-yellow-50 text-yellow-800 text-xs font-bold">
                    {ci.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {isPickerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={() => setIsPickerOpen(false)}></div>
            <div className="relative z-10 w-11/12 max-w-2xl bg-white rounded-2xl shadow-2xl p-4 sm:p-6">
              <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3">Select Ingredients</h3>
              <div className="max-h-72 overflow-y-auto border-2 border-gray-200 rounded-xl p-3 sm:p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {pantryIngredients.length === 0 && (
                    <div className="text-sm text-gray-500">No items in pantry</div>
                  )}
                  {pantryIngredients.map(ing => {
                    const qty = pantryQuantities[ing.name] || 0;
                    return (
                      <div
                        key={ing.name}
                        onClick={() => {
                          const qty = pantryQuantities[ing.name] || 0;
                          if (qty > 0) {
                            setPantryQuantities(prev => ({...prev, [ing.name]: 0}));
                          } else {
                            incrementPantry(ing.name);
                          }
                        }}
                        className={`p-3 rounded-2xl border-2 transition-colors cursor-pointer ${
                          qty > 0 ? 'bg-green-600 border-green-600 text-white' : 'bg-white border-gray-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className={`text-sm font-semibold ${qty > 0 ? 'text-white' : 'text-gray-800'}`}>{ing.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button onClick={(e) => { e.stopPropagation(); decrementPantry(ing.name); }} className={`w-8 h-8 rounded-lg border-2 ${qty > 0 ? 'border-white text-white hover:bg-white/10' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}>-</button>
                            <span className={`w-6 text-center font-bold ${qty > 0 ? 'text-white' : ''}`}>{qty}</span>
                            <button onClick={(e) => { e.stopPropagation(); incrementPantry(ing.name); }} className={`w-8 h-8 rounded-lg border-2 ${qty > 0 ? 'border-white text-white hover:bg-white/10' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}>+</button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Add other ingredient</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCustomName}
                    onChange={(e) => setNewCustomName(e.target.value)}
                    placeholder="e.g., basil, parmesan"
                    className="flex-1 px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-300 focus:border-orange-300"
                  />
                  <button onClick={addCustom} className="px-4 py-2 rounded-lg border-2 border-yellow-400 bg-yellow-50 font-semibold text-gray-800 hover:bg-yellow-100">Add</button>
                </div>

                {customIngredients.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {customIngredients.map(ci => (
                      <div key={ci.id} className="flex items-center justify-between p-3 border-2 border-gray-200 rounded-xl bg-white">
                        <span className="font-semibold text-gray-700 truncate mr-3">{ci.name}</span>
                        <div className="flex items-center gap-2">
                          <button onClick={() => decrementCustom(ci.id)} className="w-8 h-8 rounded-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50">-</button>
                          <span className="min-w-[64px] text-center font-bold">{formatUnits(ci.qty)}</span>
                          <button onClick={() => incrementCustom(ci.id)} className="w-8 h-8 rounded-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50">+</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-5 flex justify-end gap-3">
                <button onClick={() => setIsPickerOpen(false)} className="px-4 py-2 rounded-lg border-2 border-gray-300 bg-white hover:bg-gray-50">Cancel</button>
                <button onClick={async () => {
                  const token = localStorage.getItem('token');
                  if (!token) {
                    alert("Authentication error. Please log in again.");
                    return;
                  }

                  // Add new custom ingredients
                  for (const custom of customIngredients) {
                    if (custom.qty > 0) {
                      try {
                        const newIngredient = {
                          name: custom.name,
                          quantity: String(custom.qty),
                          category: 'other',
                        };
                        await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/ingredients`, newIngredient, {
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        // Add to local pantry state as well to avoid re-fetching
                        setPantryIngredients(prev => [...prev, { ...newIngredient, used: false }]);
                      } catch (error) {
                        console.error(`Failed to add custom ingredient ${custom.name}:`, error);
                      }
                    }
                  }
                  setCustomIngredients([]); // Clear custom ingredients after adding

                  setIsPickerOpen(false);
                }} className="px-5 py-2 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold shadow hover:opacity-90">Save</button>
              </div>
            </div>
          </div>
        )}

        <div className="mb-6 sm:mb-8 bg-white/95 backdrop-blur-sm rounded-xl sm:rounded-2xl p-5 sm:p-6 shadow-xl">
          <label className="text-sm sm:text-base font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
            <span className="text-xl sm:text-2xl">⚙️</span>
            Dietary Preferences
          </label>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <label className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border-2 border-gray-200 bg-white rounded-lg sm:rounded-xl cursor-pointer hover:bg-gray-50 hover:border-green-300 transition-all group">
              <input
                type="checkbox"
                checked={preferences.vegetarian}
                onChange={() => togglePreference('vegetarian')}
                className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 rounded focus:ring-2 focus:ring-green-300"
              />
              <span className="text-xs sm:text-sm font-bold text-gray-700">Vegetarian 🌱</span>
            </label>
            <label className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border-2 border-yellow-300 bg-white rounded-lg sm:rounded-xl cursor-pointer hover:bg-yellow-50 hover:border-yellow-400 transition-all group">
              <input
                type="checkbox"
                checked={preferences.glutenFree}
                onChange={() => togglePreference('glutenFree')}
                className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500 rounded focus:ring-2 focus:ring-yellow-300"
              />
              <span className="text-xs sm:text-sm font-bold text-gray-700">Gluten-Free 🌾</span>
            </label>
            <label className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border-2 border-gray-200 bg-white rounded-lg sm:rounded-xl cursor-pointer hover:bg-gray-50 hover:border-green-300 transition-all group">
              <input
                type="checkbox"
                checked={preferences.vegan}
                onChange={() => togglePreference('vegan')}
                className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 rounded focus:ring-2 focus:ring-green-300"
              />
              <span className="text-xs sm:text-sm font-bold text-gray-700">Vegan 🥬</span>
            </label>
            <label className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border-2 border-yellow-300 bg-white rounded-lg sm:rounded-xl cursor-pointer hover:bg-yellow-50 hover:border-yellow-400 transition-all group">
              <input
                type="checkbox"
                checked={preferences.dairyFree}
                onChange={() => togglePreference('dairyFree')}
                className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500 rounded focus:ring-2 focus:ring-yellow-300"
              />
              <span className="text-xs sm:text-sm font-bold text-gray-700">Dairy-Free 🥛</span>
            </label>
          </div>
        </div>

        <div className="mb-6 sm:mb-8 bg-white/95 backdrop-blur-sm rounded-xl sm:rounded-2xl p-5 sm:p-6 shadow-xl">
          <label className="text-sm sm:text-base font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
            <span className="text-xl sm:text-2xl">⚠️</span>
            Allergies
          </label>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <label className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border-2 border-gray-200 bg-white rounded-lg sm:rounded-xl cursor-pointer hover:bg-gray-50 hover:border-red-300 transition-all group">
              <input
                type="checkbox"
                checked={allergies.peanuts}
                onChange={() => toggleAllergy('peanuts')}
                className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 rounded focus:ring-2 focus:ring-red-300"
              />
              <span className="text-xs sm:text-sm font-bold text-gray-700">Peanuts 🥜</span>
            </label>
            <label className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border-2 border-gray-200 bg-white rounded-lg sm:rounded-xl cursor-pointer hover:bg-gray-50 hover:border-red-300 transition-all group">
              <input
                type="checkbox"
                checked={allergies.treeNuts}
                onChange={() => toggleAllergy('treeNuts')}
                className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 rounded focus:ring-2 focus:ring-red-300"
              />
              <span className="text-xs sm:text-sm font-bold text-gray-700">Tree Nuts 🌰</span>
            </label>
            <label className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border-2 border-gray-200 bg-white rounded-lg sm:rounded-xl cursor-pointer hover:bg-gray-50 hover:border-red-300 transition-all group">
              <input
                type="checkbox"
                checked={allergies.shellfish}
                onChange={() => toggleAllergy('shellfish')}
                className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 rounded focus:ring-2 focus:ring-red-300"
              />
              <span className="text-xs sm:text-sm font-bold text-gray-700">Shellfish 🦐</span>
            </label>
            <label className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border-2 border-gray-200 bg-white rounded-lg sm:rounded-xl cursor-pointer hover:bg-gray-50 hover:border-red-300 transition-all group">
              <input
                type="checkbox"
                checked={allergies.other}
                onChange={() => toggleAllergy('other')}
                className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 rounded focus:ring-2 focus:ring-red-300"
              />
              <span className="text-xs sm:text-sm font-bold text-gray-700">Other</span>
            </label>
          </div>
          {allergies.other && (
            <div className="mt-4">
              <input
                type="text"
                value={otherAllergyText}
                onChange={(e) => setOtherAllergyText(e.target.value)}
                placeholder="Enter other allergy (e.g., soy, sesame...)"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-300 focus:border-red-300 transition-all text-gray-700 font-medium text-sm sm:text-base"
              />
            </div>
          )}
        </div>

        <button
          onClick={handleGenerateRecipe}
          disabled={isGenerating}
          className="w-full py-4 sm:py-5 bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-800 font-bold rounded-xl sm:rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-2xl hover:shadow-yellow-500/50 text-base sm:text-lg disabled:opacity-50"
        >
          {isGenerating ? 'Generating...' : '✨ Generate Recipe ✨'}
        </button>
      </div>
    </div>
  );
}