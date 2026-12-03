import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Edit3 } from 'lucide-react';

interface Ingredient {
  id: string;
  name: string;
  emoji: string;
  category: string;
}

interface CustomIngredient {
  id: string;
  name: string;
  category: string;
  qty?: number;
}

interface IngredientSelectionProps {
  onComplete: (selectedIngredients: string[], customIngredients?: CustomIngredient[]) => void;
  isInitialSetup?: boolean;
}

const INGREDIENTS: Ingredient[] = [
  // Vegetables
  { id: '1', name: 'Tomatoes', emoji: '🍅', category: 'vegetables' },
  { id: '2', name: 'Onions', emoji: '🧅', category: 'vegetables' },
  { id: '3', name: 'Garlic', emoji: '🧄', category: 'vegetables' },
  { id: '4', name: 'Potatoes', emoji: '🥔', category: 'vegetables' },
  { id: '5', name: 'Carrots', emoji: '🥕', category: 'vegetables' },
  { id: '6', name: 'Bell Peppers', emoji: '🫑', category: 'vegetables' },
  { id: '7', name: 'Spinach', emoji: '🥬', category: 'vegetables' },
  { id: '8', name: 'Broccoli', emoji: '🥦', category: 'vegetables' },
  { id: '9', name: 'Cauliflower', emoji: '🥬', category: 'vegetables' },
  { id: '10', name: 'Eggplant', emoji: '🍆', category: 'vegetables' },
  
  // Fruits
  { id: '11', name: 'Bananas', emoji: '🍌', category: 'fruits' },
  { id: '12', name: 'Apples', emoji: '🍎', category: 'fruits' },
  { id: '13', name: 'Oranges', emoji: '🍊', category: 'fruits' },
  { id: '14', name: 'Lemons', emoji: '🍋', category: 'fruits' },
  { id: '15', name: 'Mangoes', emoji: '🥭', category: 'fruits' },
  { id: '16', name: 'Grapes', emoji: '🍇', category: 'fruits' },
  { id: '17', name: 'Strawberries', emoji: '🍓', category: 'fruits' },
  { id: '18', name: 'Avocados', emoji: '🥑', category: 'fruits' },
  
  // Proteins
  { id: '19', name: 'Chicken', emoji: '🐔', category: 'protein' },
  { id: '20', name: 'Beef', emoji: '🥩', category: 'protein' },
  { id: '21', name: 'Fish', emoji: '🐟', category: 'protein' },
  { id: '22', name: 'Eggs', emoji: '🥚', category: 'protein' },
  { id: '23', name: 'Paneer', emoji: '🧀', category: 'protein' },
  { id: '24', name: 'Tofu', emoji: '🧈', category: 'protein' },
  { id: '25', name: 'Lentils', emoji: '🫘', category: 'protein' },
  { id: '26', name: 'Chickpeas', emoji: '🫘', category: 'protein' },
  
  // Grains & Staples
  { id: '27', name: 'Rice', emoji: '🍚', category: 'grains' },
  { id: '28', name: 'Wheat Flour', emoji: '🌾', category: 'grains' },
  { id: '29', name: 'Pasta', emoji: '🍝', category: 'grains' },
  { id: '30', name: 'Bread', emoji: '🍞', category: 'grains' },
  { id: '31', name: 'Oats', emoji: '🌾', category: 'grains' },
  { id: '32', name: 'Quinoa', emoji: '🌾', category: 'grains' },
  
  // Dairy
  { id: '33', name: 'Milk', emoji: '🥛', category: 'dairy' },
  { id: '34', name: 'Cheese', emoji: '🧀', category: 'dairy' },
  { id: '35', name: 'Yogurt', emoji: '🥛', category: 'dairy' },
  { id: '36', name: 'Butter', emoji: '🧈', category: 'dairy' },
  { id: '37', name: 'Cream', emoji: '🥛', category: 'dairy' },
  
  // Spices & Herbs
  { id: '38', name: 'Ginger', emoji: '🫚', category: 'spices' },
  { id: '39', name: 'Turmeric', emoji: '🟡', category: 'spices' },
  { id: '40', name: 'Cumin', emoji: '🟤', category: 'spices' },
  { id: '41', name: 'Coriander', emoji: '🌿', category: 'spices' },
  { id: '42', name: 'Basil', emoji: '🌿', category: 'spices' },
  { id: '43', name: 'Oregano', emoji: '🌿', category: 'spices' },
  { id: '44', name: 'Chili Powder', emoji: '🌶️', category: 'spices' },
  { id: '45', name: 'Black Pepper', emoji: '⚫', category: 'spices' },
  
  // Other
  { id: '46', name: 'Olive Oil', emoji: '🫒', category: 'other' },
  { id: '47', name: 'Coconut Oil', emoji: '🥥', category: 'other' },
  { id: '48', name: 'Honey', emoji: '🍯', category: 'other' },
  { id: '49', name: 'Nuts', emoji: '🥜', category: 'other' },
  { id: '50', name: 'Seeds', emoji: '🌰', category: 'other' },
];

export default function IngredientSelection({ onComplete, isInitialSetup = false }: IngredientSelectionProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [customIngredients, setCustomIngredients] = useState<CustomIngredient[]>([]);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customIngredientText, setCustomIngredientText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('other');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const increment = (id: string) => setQuantities(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  const decrement = (id: string) => setQuantities(prev => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) - 1) }));

  const handleContinue = () => {
    const selectedIds = Object.entries(quantities).filter(([, q]) => q > 0).map(([id]) => id);
    const selectedCustom = customIngredients.filter(ci => (ci.qty || 0) > 0).map(({ id, name, category }) => ({ id, name, category }));
    const totalIngredients = selectedIds.length + selectedCustom.length;
    if (totalIngredients >= 2) {
      setShowConfirmation(true);
      // Show confirmation for 2 seconds then proceed
      setTimeout(() => {
        onComplete(selectedIds, selectedCustom);
      }, 2000);
    }
  };

  const isContinueEnabled = Object.values(quantities).filter(q => q > 0).length + customIngredients.filter(ci => (ci.qty || 0) > 0).length >= 2;

  const handleAddCustomIngredient = () => {
    if (customIngredientText.trim()) {
      const newIngredient: CustomIngredient = {
        id: `custom-${Date.now()}`,
        name: customIngredientText.trim(),
        category: selectedCategory,
        qty: 1
      };
      setCustomIngredients(prev => [...prev, newIngredient]);
      setCustomIngredientText('');
      setShowCustomModal(false);
    }
  };

  const handleRemoveCustomIngredient = (id: string) => {
    setCustomIngredients(prev => prev.filter(ing => ing.id !== id));
  };

  const categories = [
    { value: 'vegetables', label: 'Vegetables', emoji: '🥬' },
    { value: 'fruits', label: 'Fruits', emoji: '🍎' },
    { value: 'protein', label: 'Protein', emoji: '🥩' },
    { value: 'grains', label: 'Grains', emoji: '🌾' },
    { value: 'dairy', label: 'Dairy', emoji: '🥛' },
    { value: 'spices', label: 'Spices', emoji: '🌶️' },
    { value: 'other', label: 'Other', emoji: '🥄' }
  ];

  const categoryTabs = [
    { value: 'all', label: 'All', emoji: '🍽️' },
    ...categories
  ];

  // Filter ingredients based on active category and search query
  const byCategory = activeCategory === 'all'
    ? INGREDIENTS
    : INGREDIENTS.filter(ingredient => ingredient.category === activeCategory);
  const filteredIngredients = byCategory.filter(ingredient =>
    ingredient.name.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex flex-col">
      {/* Header */}
      <div className="pt-12 pb-6 px-6">
        <div className="mb-3 flex justify-end">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onComplete([], [])}
            className="py-2 px-4 rounded-xl font-semibold text-sm transition-all duration-200 shadow-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700"
          >
            Skip
          </motion.button>
        </div>
        <div className="flex items-center justify-center mb-4 gap-3">
          <img 
            src="/logo.png" 
            alt="Rusi AI Logo" 
            className="w-10 h-10 rounded-full object-cover"
          />
          <h2 className="text-2xl font-bold text-black">Rusi AI</h2>
        </div>
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-gray-800 text-center mb-2"
        >
          Let's select your ingredients
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-gray-600 text-center text-lg"
        >
          Please select two or more to proceed
        </motion.p>
        {activeCategory !== 'all' && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center justify-center gap-2 mt-2"
          >
            <span className="text-2xl">
              {categoryTabs.find(cat => cat.value === activeCategory)?.emoji}
            </span>
            <span className="text-purple-600 font-medium">
              {categoryTabs.find(cat => cat.value === activeCategory)?.label}
            </span>
          </motion.div>
        )}
      </div>

      {/* Category Tabs */}
      <div className="px-6 mb-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categoryTabs.map((category) => (
            <motion.button
              key={category.value}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveCategory(category.value)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                activeCategory === category.value
                  ? 'bg-purple-500 text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-purple-100 hover:text-purple-700'
              }`}
            >
              <span className="text-lg">{category.emoji}</span>
              <span>{category.label}</span>
            </motion.button>
          ))}
        </div>
        {/* Search Bar */}
        <div className="mt-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ingredients..."
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Ingredients List with Steppers */}
      <div className="flex-1 px-6 pb-40">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="max-w-md mx-auto"
        >
          <div className="space-y-3">
            {filteredIngredients.map((ingredient, index) => {
              const qty = quantities[ingredient.id] || 0;
              return (
                <motion.div
                  key={ingredient.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.01 }}
                  onClick={() => {
                    if (qty === 0) {
                      setQuantities(prev => ({ ...prev, [ingredient.id]: 1 }));
                    }
                  }}
                  className={`p-3 rounded-2xl border-2 transition-colors cursor-pointer ${
                    qty > 0 ? 'bg-green-600 border-green-600 text-white' : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{ingredient.emoji}</span>
                      <span className={`text-sm font-semibold ${qty > 0 ? 'text-white' : 'text-gray-800'}`}>{ingredient.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => decrement(ingredient.id)} className={`w-8 h-8 rounded-lg border-2 ${qty > 0 ? 'border-white text-white hover:bg-white/10' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}>-</button>
                      <span className={`w-6 text-center font-bold ${qty > 0 ? 'text-white' : ''}`}>{qty}</span>
                      <button onClick={() => increment(ingredient.id)} className={`w-8 h-8 rounded-lg border-2 ${qty > 0 ? 'border-white text-white hover:bg-white/10' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}>+</button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Custom Ingredients */}
          {customIngredients.map((ingredient, index) => {
            const categoryEmoji = categories.find(cat => cat.value === ingredient.category)?.emoji || '🥄';
            return (
              <motion.div
                key={ingredient.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + (INGREDIENTS.length + index) * 0.01 }}
                className="relative p-3 rounded-2xl border-2 bg-white border-green-300"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{categoryEmoji}</span>
                    <span className="text-sm font-semibold text-green-700">{ingredient.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setCustomIngredients(prev => prev.map(ci => ci.id === ingredient.id ? { ...ci, qty: Math.max(0, (ci.qty || 0) - 1) } : ci))} className="w-8 h-8 rounded-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50">-</button>
                    <span className="w-6 text-center font-bold">{ingredient.qty || 0}</span>
                    <button onClick={() => setCustomIngredients(prev => prev.map(ci => ci.id === ingredient.id ? { ...ci, qty: (ci.qty || 0) + 1 } : ci))} className="w-8 h-8 rounded-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50">+</button>
                  </div>
                </div>
                <button
                  onClick={() => handleRemoveCustomIngredient(ingredient.id)}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </motion.div>
            );
          })}

          {/* Add Custom Ingredient Button */}
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 + (INGREDIENTS.length + customIngredients.length) * 0.02 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCustomModal(true)}
            className="mt-3 p-3 rounded-2xl border-2 border-dashed border-purple-300 bg-purple-50 hover:bg-purple-100 hover:border-purple-400 transition-all duration-200"
          >
            <div className="text-center">
              <div className="text-2xl mb-1">➕</div>
              <div className="text-xs font-medium text-purple-700">
                Add Other
              </div>
            </div>
          </motion.button>
        </motion.div>
      </div>

      {/* Floating Continue Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="fixed bottom-0 left-0 right-0 z-40 p-4 pb-8"
        style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom, 2rem))' }}
      >
        <div className="max-w-sm mx-auto">
          <motion.button
            whileHover={{ scale: isContinueEnabled ? 1.05 : 1 }}
            whileTap={{ scale: isContinueEnabled ? 0.95 : 1 }}
            onClick={handleContinue}
            disabled={!isContinueEnabled}
            className={`w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-200 shadow-2xl ${
              isContinueEnabled
                ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 hover:shadow-3xl'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
          <div className="flex items-center justify-center gap-2">
            <span>Continue</span>
            {isContinueEnabled && (
              <motion.div
                animate={{ x: [0, 4, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="text-xl"
              >
                →
              </motion.div>
            )}
          </div>
          </motion.button>
        </div>
      </motion.div>

      {/* Confirmation Message */}
      <AnimatePresence>
        {showConfirmation && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 text-center"
            >
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-3xl"
                >
                  ✅
                </motion.div>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {isInitialSetup ? 'Pantry Created!' : 'Pantry Updated!'}
              </h3>
              <p className="text-gray-600 mb-4">
                {isInitialSetup 
                  ? 'Your ingredients have been added to your pantry successfully.'
                  : 'Your pantry has been updated with new ingredients.'
                }
              </p>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 2 }}
                className="h-1 bg-gradient-to-r from-green-400 to-green-600 rounded-full"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Ingredient Modal */}
      <AnimatePresence>
        {showCustomModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowCustomModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-purple-600" />
                  Add Custom Ingredient
                </h3>
                <button
                  onClick={() => setShowCustomModal(false)}
                  className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ingredient Name
                  </label>
                  <input
                    type="text"
                    value={customIngredientText}
                    onChange={(e) => setCustomIngredientText(e.target.value)}
                    placeholder="e.g., Fresh Basil, Coconut Milk, etc."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {categories.map((category) => (
                      <button
                        key={category.value}
                        onClick={() => setSelectedCategory(category.value)}
                        className={`p-3 rounded-lg border-2 transition-all flex items-center gap-2 ${
                          selectedCategory === category.value
                            ? 'border-purple-500 bg-purple-50 text-purple-700'
                            : 'border-gray-200 hover:border-purple-300 text-gray-700'
                        }`}
                      >
                        <span className="text-lg">{category.emoji}</span>
                        <span className="text-sm font-medium">{category.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowCustomModal(false)}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddCustomIngredient}
                    disabled={!customIngredientText.trim()}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add Ingredient
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}