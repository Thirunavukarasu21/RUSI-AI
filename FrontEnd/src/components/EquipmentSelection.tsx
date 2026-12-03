import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Equipment {
  id: string;
  name: string;
  emoji: string;
}

interface EquipmentSelectionProps {
  onComplete: (selectedEquipment: string[]) => void;
}

const KITCHEN_EQUIPMENT: Equipment[] = [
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

export default function EquipmentSelection({ onComplete }: EquipmentSelectionProps) {
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const toggleEquipment = (equipmentId: string) => {
    setSelectedEquipment(prev =>
      prev.includes(equipmentId)
        ? prev.filter(id => id !== equipmentId)
        : [...prev, equipmentId]
    );
  };

  const handleContinue = () => {
    setShowConfirmation(true);
    setTimeout(() => {
      onComplete(selectedEquipment);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex flex-col">
      <div className="pt-12 pb-6 px-6">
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
          Select your kitchen equipment
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-gray-600 text-center text-lg"
        >
          This helps us suggest better recipes for you.
        </motion.p>
      </div>

      <div className="flex-1 px-6 pb-40">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-3 gap-3 max-w-md mx-auto"
        >
          {KITCHEN_EQUIPMENT.map((equipment, index) => {
            const isSelected = selectedEquipment.includes(equipment.id);
            return (
              <motion.button
                key={equipment.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + index * 0.02 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleEquipment(equipment.id)}
                className={`p-3 rounded-2xl border-2 transition-all duration-200 ${
                  isSelected
                    ? 'bg-blue-100 border-blue-500 shadow-md'
                    : 'bg-white border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="text-center">
                  <div className="text-2xl mb-1">{equipment.emoji}</div>
                  <div className={`text-xs font-medium ${
                    isSelected ? 'text-blue-700' : 'text-gray-700'
                  }`}>
                    {equipment.name}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="fixed bottom-0 left-0 right-0 z-40 p-4 pb-8"
        style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom, 2rem))' }}
      >
        <div className="max-w-sm mx-auto">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleContinue}
            className="w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-200 shadow-2xl bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 hover:shadow-3xl"
          >
            Continue
          </motion.button>
        </div>
      </motion.div>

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
                Pantry Created!
              </h3>
              <p className="text-gray-600 mb-4">
                Your ingredients and equipment have been saved.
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
    </div>
  );
}
