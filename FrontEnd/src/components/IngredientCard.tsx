import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, CheckCircle, X, Check } from 'lucide-react';
import axios from 'axios'; // For making API calls

// Define the shape of the data for an ingredient
interface Ingredient {
  name: string;
  quantity: string;
  category: string;
  used?: boolean;
}

// Define the shape of the props the component expects from its parent
interface IngredientCardProps {
  ingredient: Ingredient;
  index: number;
  onUpdate: () => void; // A function to tell the parent (Inventory.tsx) to reload the list
  isGroupDeleteMode?: boolean;
  isSelected?: boolean;
  onToggleSelection?: () => void;
}

const CATEGORY_COLORS: { [key: string]: string } = {
  vegetables: 'from-green-400 to-green-600',
  fruits: 'from-red-400 to-pink-600',
  spices: 'from-yellow-400 to-orange-600',
  dairy: 'from-blue-400 to-blue-600',
  protein: 'from-purple-400 to-purple-600',
  grains: 'from-amber-400 to-amber-600',
  other: 'from-gray-400 to-gray-600'
};

const CATEGORY_ICONS: { [key: string]: string } = {
  vegetables: '🥬',
  fruits: '🍎',
  spices: '🌶️',
  dairy: '🥛',
  protein: '🍖',
  grains: '🌾',
  other: '📦'
};

function IngredientCard({ ingredient, index, onUpdate, isGroupDeleteMode = false, isSelected = false, onToggleSelection }: IngredientCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  
  // Use a number for the local quantity state for easier manipulation
  const initialQty = parseInt(ingredient.quantity || '0', 10);
  const [qty, setQty] = useState<number>(isNaN(initialQty) ? 0 : initialQty);

  // --- Replaced localDb with backend API call ---
  const handleDelete = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    setIsDeleting(true);
    try {
      await axios.delete('http://localhost:5000/api/ingredients', {
        headers: { Authorization: `Bearer ${token}` },
        data: { names: [ingredient.name] } // The backend expects a list of names
      });
      await onUpdate(); // Tell the parent component to reload the full ingredient list
    } catch (error) {
      console.error("Failed to delete ingredient:", error);
      alert(`Could not delete ${ingredient.name}.`);
    } finally {
      setIsDeleting(false);
      setShowConfirmDelete(false);
    }
  };

  // --- Replaced localDb with backend API call ---
  const handleToggleUsed = async () => {
    // If in group delete mode, the click should be for selection, not toggling 'used'
    if (isGroupDeleteMode) {
      onToggleSelection?.();
      return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      // Send the opposite of the current 'used' status to the backend
      await axios.put(
        `http://localhost:5000/api/ingredients/${encodeURIComponent(ingredient.name)}`,
        { used: !ingredient.used },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await onUpdate(); // Refresh the list to show the change
    } catch (error) {
      console.error("Failed to toggle 'used' status:", error);
    }
  };
  
  // --- Replaced localDb with backend API call ---
  const persistQty = async (nextQty: number) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      await axios.put(
        `http://localhost:5000/api/ingredients/${encodeURIComponent(ingredient.name)}`,
        { quantity: String(nextQty) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // We don't call onUpdate() here for a smoother user experience,
      // relying on the local state 'qty' for an "optimistic update".
    } catch (error) {
      console.error("Failed to update quantity:", error);
      // If the API call fails, revert the state to its original value
      setQty(qty); 
    }
  };

  const decrementQty = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = Math.max(0, qty - 1);
    setQty(next);
    persistQty(next); // Send the update to the backend
  };

  const incrementQty = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = qty + 1;
    setQty(next);
    persistQty(next); // Send the update to the backend
  };

  const categoryColor = CATEGORY_COLORS[ingredient.category] || CATEGORY_COLORS.other;
  const categoryIcon = CATEGORY_ICONS[ingredient.category] || CATEGORY_ICONS.other;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
      transition={{ delay: index * 0.05 }}
      className="relative"
    >
      <motion.div
        className={`relative bg-white rounded-2xl shadow-lg p-5 transition-all ${
          ingredient.used ? 'opacity-60' : ''
        } ${
          isGroupDeleteMode 
            ? 'cursor-pointer' 
            : 'cursor-pointer' // Always allow clicking to toggle 'used'
        } ${
          isSelected && isGroupDeleteMode
            ? 'ring-2 ring-red-500 bg-red-50'
            : ''
        }`}
        onClick={handleToggleUsed} // Click now toggles 'used' or selects for deletion
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            {isGroupDeleteMode && (
              <button
                onClick={(e) => { e.stopPropagation(); onToggleSelection?.(); }}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'bg-red-500 border-red-500 text-white' : 'border-gray-300 hover:border-red-400'}`}
              >
                {isSelected && <Check className="w-4 h-4" />}
              </button>
            )}
            
            <div className={`w-12 h-12 bg-gradient-to-br ${categoryColor} rounded-xl flex items-center justify-center text-2xl shadow-md`}>
              {categoryIcon}
            </div>
            <div>
              <h3 className={`text-lg font-bold ${ingredient.used ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                {ingredient.name}
              </h3>
              <p className="text-sm text-gray-500 capitalize">{ingredient.category}</p>
            </div>
          </div>
          
          {!isGroupDeleteMode && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <button onClick={decrementQty} className="w-8 h-8 rounded-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50">-</button>
                <span className="w-6 text-center font-bold">{qty}</span>
                <button onClick={incrementQty} className="w-8 h-8 rounded-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50">+</button>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setShowConfirmDelete(true); }}
                className="p-2 rounded-full hover:bg-red-100 transition-colors group"
                title="Remove ingredient"
              >
                <X className="w-4 h-4 text-gray-400 group-hover:text-red-500 transition-colors" />
              </button>
            </div>
          )}
        </div>

        {ingredient.used && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-3 right-3 bg-green-500 text-white p-1 rounded-full">
            <CheckCircle className="w-5 h-5" />
          </motion.div>
        )}
      </motion.div>

      <AnimatePresence>
        {showConfirmDelete && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowConfirmDelete(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 className="w-8 h-8 text-red-500" /></div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Remove Ingredient?</h3>
                <p className="text-gray-600">Are you sure you want to remove <strong>"{ingredient.name}"</strong> from your pantry? This action cannot be undone.</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowConfirmDelete(false)} className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors">Cancel</button>
                <button onClick={handleDelete} disabled={isDeleting} className="flex-1 px-4 py-3 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {isDeleting ? (<><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Removing...</>) : (<><Trash2 className="w-4 h-4" />Remove</>)}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default IngredientCard;