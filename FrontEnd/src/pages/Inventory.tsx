import { useState, useEffect, useRef } from 'react';
import { Plus, Sparkles, ChefHat, Clock, X, Trash2, Camera, Zap, Edit, Users } from 'lucide-react';
import IngredientCard from '../components/IngredientCard';
import IngredientSelection from '../components/IngredientSelection';
import EquipmentSelection from '../components/EquipmentSelection';
import { getIngredients, addIngredient, Ingredient } from '../lib/localDb';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

// The Ingredient type now matches the backend data model
interface Ingredient {
  name: string;
  quantity: string;
  category: string;
}

interface RecipeCard {
  id: string;
  title: string;
  image: string;
  cookTime: string;
  rating: number;
  difficulty: string;
  category: string;
  isAISuggested?: boolean;
}



const KITCHEN_EQUIPMENT = [
  { id: '1', name: 'Microwave Oven', emoji: '♨️' },
  { id: '2', name: 'Air Fryer', emoji: '🌬️' },
  { id: '3', name: 'Grill', emoji: '🍳' },
  { id: '4', name: 'Mixer / Blender', emoji: '🍹' },
  { id: '5', name: 'Toaster', emoji: '🍞' },
  { id: '6', name: 'Coffee Maker', emoji: '☕' },
  { id: '7', name: 'Electric Kettle', emoji: '💧' },
  { id: '8', name: 'Rice Cooker', emoji: '🍚' },
  { id: '9', name: 'Instant Pot', emoji: '🍲' },
  { id: '10', name: 'Mixer Grinder', emoji: '🌀' },
  { id: '11', name: 'Sandwich Maker', emoji: '🥪' },
  { id: '12', name: 'Pressure Cooker', emoji: '💨' },
];

interface InventoryProps {
  onOpenChat?: (message?: string) => void;
}

function Inventory({ onOpenChat }: InventoryProps) {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [kitchenEquipment, setKitchenEquipment] = useState<{ id: string; name: string; emoji: string; }[]>([]);
  const [showTooltip, setShowTooltip] = useState(false);
  const [showIngredientSelection, setShowIngredientSelection] = useState(false);
  const [isGroupDeleteMode, setIsGroupDeleteMode] = useState(false);
  const [selectedForDelete, setSelectedForDelete] = useState<string[]>([]); // Now stores ingredient names
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  const [isEquipmentEditMode, setIsEquipmentEditMode] = useState(false);
  const [showEquipmentSelection, setShowEquipmentSelection] = useState(false);
  const [suggestedRecipes, setSuggestedRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeCard | null>(null);
  const [detailedRecipe, setDetailedRecipe] = useState<any>(null);
  const [isGeneratingDetails, setIsGeneratingDetails] = useState(false);


  // State and refs for camera functionality
  const [showCameraInstruction, setShowCameraInstruction] = useState(false);
  const [showCameraView, setShowCameraView] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // --- Replaced localDb with a backend API call ---
  const loadIngredients = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
        console.error("Authentication token not found. Please log in.");
        return;
    };

    try {
      const response = await axios.get('http://localhost:5000/api/ingredients', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setIngredients(response.data);
    } catch (error) {
      console.error("Failed to fetch ingredients:", error);
    }
  };

  const loadEquipment = () => {
    const equipmentIds = JSON.parse(localStorage.getItem('kitchenEquipment') || '[]') as string[];
    const userEquipment = KITCHEN_EQUIPMENT.filter(equip => equipmentIds.includes(equip.id));
    setKitchenEquipment(userEquipment);
  };

  const fetchAISuggestions = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/ai/recommendations`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSuggestedRecipes(response.data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch AI suggestions');
    } finally {
      setLoadingSuggestions(false);
    }
  };

  useEffect(() => {
    setLoading(true)
    loadIngredients();
    loadEquipment();
    fetchAISuggestions();
    setLoading(false)
  }, []);

  // Effect to manage the camera stream
  useEffect(() => {
    if (showCameraView && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [showCameraView, stream]);

  // --- Replaced localDb with backend API calls ---
  const handleIngredientSelectionComplete = async (selectedIds: string[], customIngredients?: any[]) => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Authentication error. Please log in again.");
      return;
    }
    
    // This map helps create full ingredient objects from the selection component
    const ingredientMap: { [key: string]: { name: string; category: string; quantity: string } } = {
        '1': { name: 'Tomatoes', category: 'vegetables', quantity: '1' }, '2': { name: 'Onions', category: 'vegetables', quantity: '1' }, '3': { name: 'Garlic', category: 'vegetables', quantity: '1' },
        // ... (you can expand this map with more predefined items)
    };

    const newIngredients: Ingredient[] = [];

    selectedIds.forEach(id => {
        if (ingredientMap[id]) newIngredients.push(ingredientMap[id]);
    });
    
    if (customIngredients) {
        customIngredients.forEach(item => newIngredients.push({ name: item.name, category: item.category, quantity: '1' }));
    }

    // Send each new ingredient to the backend
    for (const ingredient of newIngredients) {
        try {
            await axios.post('http://localhost:5000/api/ingredients', ingredient, {
                headers: { Authorization: `Bearer ${token}` },
            });
        } catch (error) {
            console.error(`Failed to add ingredient ${ingredient.name}:`, error);
        }
    }

    setShowIngredientSelection(false);
    await loadIngredients(); // Refresh the list from the backend
  };

  const handleEquipmentSelectionComplete = (selectedEquipmentIds: string[]) => {
    const currentEquipmentIds = JSON.parse(localStorage.getItem('kitchenEquipment') || '[]') as string[];
    const newEquipmentIds = [...new Set([...currentEquipmentIds, ...selectedEquipmentIds])];
    localStorage.setItem('kitchenEquipment', JSON.stringify(newEquipmentIds));
    loadEquipment();
    setShowEquipmentSelection(false);
  };

  const removeEquipment = (equipmentId: string) => {
    const currentEquipmentIds = JSON.parse(localStorage.getItem('kitchenEquipment') || '[]') as string[];
    const newEquipmentIds = currentEquipmentIds.filter(id => id !== equipmentId);
    localStorage.setItem('kitchenEquipment', JSON.stringify(newEquipmentIds));
    loadEquipment();
  };

  const toggleGroupDeleteMode = () => {
    setIsGroupDeleteMode(!isGroupDeleteMode);
    setSelectedForDelete([]);
  };

  // Now uses ingredient names for selection state
  const toggleIngredientSelection = (ingredientName: string) => {
    setSelectedForDelete(prev => 
      prev.includes(ingredientName)
        ? prev.filter(name => name !== ingredientName)
        : [...prev, ingredientName]
    );
  };

  // --- Replaced localDb with a backend API call ---
  const handleBulkDelete = async () => {
    const token = localStorage.getItem('token');
    if (!token || selectedForDelete.length === 0) return;
    
    try {
      await axios.delete('http://localhost:5000/api/ingredients', {
        headers: { Authorization: `Bearer ${token}` },
        data: { names: selectedForDelete } // Pass the ingredient names to be deleted
      });
    } catch (error) {
      console.error("Failed to delete ingredients:", error);
      alert("An error occurred while deleting ingredients.");
    }
    
    // Reset state and refresh the list from the backend
    setSelectedForDelete([]);
    setIsGroupDeleteMode(false);
    setShowBulkDeleteConfirm(false);
    await loadIngredients();
  };

  // --- Camera and Image Processing Functions ---
  const startCamera = async () => {
    setShowCameraInstruction(false);
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const streamData = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        setStream(streamData);
        setShowCameraView(true);
      } catch (error) {
        console.error("Error accessing camera:", error);
        alert("Could not access camera. Please check permissions and try again.");
      }
    } else {
      alert("Your browser does not support live camera access. Please upload a photo instead.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCameraView(false);
  };
  
  const handleCapturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      context?.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (blob) {
          const capturedFile = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
          processImageFile(capturedFile);
        }
      }, 'image/jpeg');
      stopCamera();
    }
  };

  const handleUploadClick = () => {
    setShowCameraInstruction(false);
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const processImageFile = async (file: File) => {
    const token = localStorage.getItem('token');
    if (!token) {
        alert("Authentication error. Please log in again.");
        return;
    }

    setShowIngredientSelection(false);
    setIsProcessingImage(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await axios.post('http://localhost:5000/api/process-image', formData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data',
            },
        });
        alert(response.data.message || "Ingredients added successfully!");
        await loadIngredients(); // Refresh the pantry list from the backend
    } catch (error: any) {
        console.error("Error processing image:", error);
        const errorMessage = error.response?.data?.detail || "Failed to process image. Please try again.";
        alert(`Error: ${errorMessage}`);
    } finally {
        setIsProcessingImage(false);
    }
  };

  const handleTryThisRecipe = async (recipe: RecipeCard) => {
    setSelectedRecipe(recipe);
    setIsGeneratingDetails(true);

    const requestBody = {
      ingredients: [recipe.title],
      preferences: {},
      allergies: {},
      otherAllergyText: "",
    };

    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/generate-recipe`, requestBody);
      if (response.data) {
        setDetailedRecipe(response.data);
      } else {
        console.error("API returned empty data for detailed recipe.");
        alert("Could not generate recipe details. The server returned empty data.");
      }
    } catch (error) {
      console.error("Failed to generate detailed recipe:", error);
      alert("Failed to generate detailed recipe. Please try again.");
    } finally {
      setIsGeneratingDetails(false);
    }
  };

  const categories = ['all', 'vegetables', 'fruits', 'spices', 'dairy', 'protein', 'grains', 'other'];
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredIngredients = ingredients.filter(ing =>
    selectedCategory === 'all' || ing.category === selectedCategory
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-green-50 pb-20 pt-20">
      <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileSelect} style={{ display: 'none' }} />
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
            <div>
                <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800">My Pantry</h1>
                <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs sm:text-sm font-bold border border-orange-200">
                    {ingredients.length} item{ingredients.length === 1 ? '' : 's'}
                </span>
                </div>
                <p className="text-sm sm:text-base text-gray-600">Track what you have, discover what you can make</p>
            </div>
            <div className="relative" onMouseEnter={() => setShowTooltip(true)} onMouseLeave={() => setShowTooltip(false)}>
                <motion.div whileHover={{ scale: 1.1, rotate: 10 }} className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg cursor-pointer">
                <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                </motion.div>
                <AnimatePresence>
                {showTooltip && (
                    <motion.div initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.9 }} className="absolute right-0 top-16 bg-gray-900 text-white px-4 py-2 rounded-xl text-sm whitespace-nowrap shadow-xl z-10">
                    Rusi can suggest recipes based on these ingredients
                    <div className="absolute -top-2 right-4 w-4 h-4 bg-gray-900 transform rotate-45"></div>
                    </motion.div>
                )}
                </AnimatePresence>
            </div>
        </div>

        <div className="mb-6 sm:mb-8">
            <div className="flex gap-3">
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setShowIngredientSelection(true)} className="flex-1 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all font-medium flex items-center justify-center gap-2">
                <Plus className="w-5 h-5" />
                Add Ingredients
                </motion.button>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={toggleGroupDeleteMode} className={`px-6 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all font-medium flex items-center justify-center gap-2 ${isGroupDeleteMode ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-gray-500 text-white hover:bg-gray-600'}`}>
                <Trash2 className="w-5 h-5" />
                {isGroupDeleteMode ? 'Cancel' : 'Remove'}
                </motion.button>
            </div>
            {isGroupDeleteMode && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-4 p-4 bg-red-50 border border-red-200 rounded-2xl">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center"><Trash2 className="w-4 h-4 text-red-500" /></div>
                    <div>
                        <p className="font-medium text-red-800">Group Delete Mode</p>
                        <p className="text-sm text-red-600">Select ingredients to remove ({selectedForDelete.length} selected)</p>
                    </div>
                    </div>
                    {selectedForDelete.length > 0 && (
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setShowBulkDeleteConfirm(true)} className="px-4 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors flex items-center gap-2">
                        <Trash2 className="w-4 h-4" />
                        Delete Selected
                    </motion.button>
                    )}
                </div>
                </motion.div>
            )}
        </div>

        <div className="flex gap-2 mb-6 sm:mb-8 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((cat) => (
                <motion.button key={cat} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setSelectedCategory(cat)} className={`px-4 sm:px-5 py-2 rounded-full font-medium transition-all whitespace-nowrap text-sm sm:text-base ${selectedCategory === cat ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-50 shadow'}`}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </motion.button>
            ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-8 sm:mb-12">
            <AnimatePresence>
                {filteredIngredients.map((ingredient, index) => (
                <IngredientCard 
                    key={ingredient.name} 
                    ingredient={ingredient} 
                    index={index} 
                    onUpdate={loadIngredients} 
                    isGroupDeleteMode={isGroupDeleteMode} 
                    isSelected={selectedForDelete.includes(ingredient.name)} 
                    onToggleSelection={() => toggleIngredientSelection(ingredient.name)} 
                />
                ))}
            </AnimatePresence>
        </div>

        {filteredIngredients.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-16">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-orange-200 to-yellow-200 rounded-full flex items-center justify-center mx-auto mb-4"><ChefHat className="w-10 h-10 sm:w-12 sm:h-12 text-orange-600" /></div>
            <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Your pantry is empty</h3>
            <p className="text-sm sm:text-base text-gray-600">Start adding ingredients to get personalized recipe suggestions</p>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8 sm:mb-12"
        >
          <div className="flex items-center gap-3 mb-4">
            <Zap className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">My Kitchen Equipment</h2>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsEquipmentEditMode(!isEquipmentEditMode)}
              className="p-2 rounded-full hover:bg-gray-200 transition-colors"
            >
              <Edit className="w-5 h-5 text-gray-600" />
            </motion.button>
          </div>
          {kitchenEquipment.length > 0 || isEquipmentEditMode ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {kitchenEquipment.map((equip, index) => (
                <motion.div
                  key={equip.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="relative bg-white rounded-2xl shadow-lg p-4 text-center"
                >
                  {isEquipmentEditMode && (
                    <motion.button
                      onClick={() => removeEquipment(equip.id)}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors z-10"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  )}
                  <div className="text-3xl mb-2">{equip.emoji}</div>
                  <p className="text-sm font-semibold text-gray-700">{equip.name}</p>
                </motion.div>
              ))}
              {isEquipmentEditMode && (
                <motion.button
                  onClick={() => setShowEquipmentSelection(true)}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: kitchenEquipment.length * 0.05 }}
                  className="flex flex-col items-center justify-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300 hover:bg-gray-100 hover:border-gray-400 transition-all"
                >
                  <Plus className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm font-semibold text-gray-600">Add Equipment</span>
                </motion.button>
              )}
            </div>
          ) : (
            <div className="text-center py-8 bg-white rounded-2xl shadow-lg">
              <p className="text-gray-600">You haven't selected any kitchen equipment yet.</p>
            </div>
          )}
        </motion.div>

        {ingredients.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl p-5 sm:p-8">
            <div className="flex items-center gap-3 mb-5 sm:mb-6">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center"><Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-white" /></div>
                <div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">AI Suggested Recipes</h2>
                <p className="text-gray-600 text-xs sm:text-sm">Based on your current inventory</p>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {loading ? (
                <div className="text-center text-xl font-semibold text-gray-700">Loading AI suggestions...</div>
              ) : error ? (
                <div className="text-center text-xl font-semibold text-red-600">Error: {error}</div>
              ) : (
                Array.isArray(suggestedRecipes) && suggestedRecipes.map((recipe, index) => (
                  <motion.div key={recipe.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * index }} whileHover={{ y: -8, scale: 1.02 }} className="relative bg-gradient-to-br from-white to-gray-50 rounded-xl sm:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all group">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-yellow-400 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                    <div className="relative h-40 sm:h-48 overflow-hidden">
                      <img src={recipe.image} alt={recipe.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute top-3 right-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">{recipe.matchedIngredients} matched</div>
                    </div>
                    <div className="p-4 sm:p-5">
                      <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-2 group-hover:text-orange-600 transition-colors">{recipe.title}</h3>
                      <div className="flex items-center gap-2 text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4"><Clock className="w-4 h-4" /><span>{recipe.cookTime}</span></div>
                      <motion.button onClick={() => handleTryThisRecipe(recipe)} disabled={isGeneratingDetails && selectedRecipe?.id === recipe.id} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full py-2.5 sm:py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all relative overflow-hidden group text-sm sm:text-base">
                        <span className="relative z-10"> {isGeneratingDetails && selectedRecipe?.id === recipe.id ? 'Generating...' : 'Try This Recipe'}</span>
                        <motion.div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500" initial={{ x: '-100%' }} whileHover={{ x: 0 }} transition={{ duration: 0.3 }} />
                      </motion.button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </div>
      
      {detailedRecipe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 sm:p-6 md:p-8">
              <button
                onClick={() => setDetailedRecipe(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-gray-100 hover:bg-gray-200"
              >
                <X className="w-6 h-6" />
              </button>
              <div className="flex items-center gap-2 sm:gap-3 mb-5 sm:mb-6">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-orange-400 to-red-400 rounded-xl sm:rounded-2xl shadow-lg">
                  <ChefHat className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                </div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
                  {detailedRecipe.title}
                </h2>
              </div>

              <div className="flex flex-wrap gap-3 sm:gap-4 mb-6 sm:mb-8">
                <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-yellow-400 rounded-full shadow-md">
                  <Clock className="w-4 h-4 text-gray-700" />
                  <span className="text-xs sm:text-sm font-semibold text-gray-700">{detailedRecipe.cookTime}</span>
                </div>
                <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-green-300 rounded-full shadow-md">
                  <Users className="w-4 h-4 text-gray-700" />
                  <span className="text-xs sm:text-sm font-semibold text-gray-700">{detailedRecipe.servings}</span>
                </div>
              </div>

              <div className="mb-6 sm:mb-8">
                <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 sm:h-6 bg-orange-500 rounded-full"></span>
                  Ingredients
                </h3>
                <ul className="space-y-2.5 sm:space-y-3 text-sm sm:text-base text-gray-700">
                  {detailedRecipe.ingredients.map((ing: string, index: number) => (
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
                  {detailedRecipe.instructions.map((step: string, index: number) => (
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
                  disabled={true}
                  className="flex-1 py-3 px-4 sm:px-6 bg-gradient-to-br from-orange-400 to-red-400 text-white font-semibold rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:scale-105 text-sm sm:text-base"
                >
                  Switch to Voice Mode
                </button>
                <button
                  onClick={() => {
                    if (onOpenChat && detailedRecipe) {
                      const recipeText = `I'd like to talk about the recipe: ${detailedRecipe.title}.\n\nIngredients:\n${detailedRecipe.ingredients.join('\n')}\n\nInstructions:\n${detailedRecipe.instructions.map((step: string, i: number) => `${i + 1}. ${step}`).join('\n')}`;
                      onOpenChat(recipeText);
                      setDetailedRecipe(null);
                    }
                  }}
                  className="flex-1 py-3 px-4 sm:px-6 bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-800 font-semibold rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:scale-105 text-sm sm:text-base"
                >
                  Continue in Text Chat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* All Modals are now included */}
      <AnimatePresence>
        {isProcessingImage && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 flex flex-col items-center justify-center z-[80] p-4 text-white">
                <motion.div className="w-16 h-16 border-4 border-t-4 border-t-orange-500 border-gray-200 rounded-full animate-spin" initial={{ scale: 0.5 }} animate={{ scale: 1, rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}></motion.div>
                <p className="mt-4 text-lg font-semibold">AI is analyzing your image...</p>
                <p className="text-sm text-gray-300">This may take a moment.</p>
            </motion.div>
        )}
        
        {showIngredientSelection && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowIngredientSelection(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <h2 className="text-2xl font-bold text-gray-800">Add Ingredients to Pantry</h2>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={() => setShowCameraInstruction(true)} className="p-2 rounded-full bg-orange-100 text-orange-600 hover:bg-orange-200 transition-colors" aria-label="Add from Image">
                      <Camera className="w-6 h-6" />
                    </motion.button>
                  </div>
                  <button onClick={() => setShowIngredientSelection(false)} className="p-2 rounded-full hover:bg-gray-100 transition-colors"><X className="w-6 h-6 text-gray-500" /></button>
                </div>
                <p className="text-gray-600 mt-2">Select ingredients from our collection or add your own custom ones</p>
              </div>
              <div className="max-h-[calc(90vh-120px)] overflow-y-auto">
                <IngredientSelection onComplete={handleIngredientSelectionComplete} isInitialSetup={false} />
              </div>
            </motion.div>
          </motion.div>
        )}

        {showEquipmentSelection && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowEquipmentSelection(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-800">Add Equipment to Kitchen</h2>
                  <button onClick={() => setShowEquipmentSelection(false)} className="p-2 rounded-full hover:bg-gray-100 transition-colors"><X className="w-6 h-6 text-gray-500" /></button>
                </div>
                <p className="text-gray-600 mt-2">Select equipment you own.</p>
              </div>
              <div className="max-h-[calc(90vh-120px)] overflow-y-auto">
                <EquipmentSelection onComplete={handleEquipmentSelectionComplete} />
              </div>
            </motion.div>
          </motion.div>
        )}

        {showBulkDeleteConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowBulkDeleteConfirm(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 className="w-8 h-8 text-red-500" /></div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Delete {selectedForDelete.length} Ingredient{selectedForDelete.length > 1 ? 's' : ''}?</h3>
                <p className="text-gray-600">Are you sure you want to remove {selectedForDelete.length} ingredient{selectedForDelete.length > 1 ? 's' : ''} from your pantry? This action cannot be undone.</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowBulkDeleteConfirm(false)} className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors">Cancel</button>
                <button onClick={handleBulkDelete} className="flex-1 px-4 py-3 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors flex items-center justify-center gap-2"><Trash2 className="w-4 h-4" />Delete All</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      
        {showCameraInstruction && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-4" onClick={() => setShowCameraInstruction(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center" onClick={(e) => e.stopPropagation()}>
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4"><Camera className="w-8 h-8 text-orange-500" /></div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Add from Image</h3>
              <p className="text-gray-600 mb-4">For best results, take a clear photo of a grocery bill or your ingredients. On mobile, this will open your camera. On desktop, it will open a file upload prompt.</p>
              <p className="text-xs text-red-500 bg-red-50 p-2 rounded-lg mb-6">Please note: Ingredient detection accuracy may vary.</p>
              <div className="flex flex-col gap-3">
                <button onClick={startCamera} className="w-full px-4 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors flex items-center justify-center gap-2">
                  <Camera className="w-5 h-5" />
                  Open Live Camera
                </button>
                <button onClick={handleUploadClick} className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors">
                  Upload a Photo
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      
        {showCameraView && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/80 flex flex-col items-center justify-center z-[70] p-4">
            <video ref={videoRef} autoPlay playsInline className="w-full max-w-2xl h-auto rounded-2xl" />
            <div className="flex gap-4 mt-6">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleCapturePhoto} className="px-6 py-3 bg-orange-500 text-white rounded-full font-semibold text-lg shadow-lg">
                Capture
              </motion.button>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={stopCamera} className="px-6 py-3 bg-gray-600 text-white rounded-full font-semibold text-lg shadow-lg">
                Cancel
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Inventory;