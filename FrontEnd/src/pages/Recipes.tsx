import { useState } from 'react';
import { Mic, Clock, Star, ChefHat, Sparkles, Heart, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Recipe {
  id: string;
  title: string;
  image: string;
  cookTime: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  rating: number;
  isFavorite: boolean;
  isAISuggested?: boolean;
  description: string;
}

export default function Recipes() {
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [recipes, setRecipes] = useState<Recipe[]>([
    {
      id: '1',
      title: 'Butter Chicken Masala',
      image: 'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=800',
      cookTime: '45 min',
      difficulty: 'Medium',
      rating: 4.8,
      isFavorite: false,
      isAISuggested: true,
      description: 'Rich and creamy North Indian favorite'
    },
    {
      id: '2',
      title: 'Paneer Tikka',
      image: 'https://images.pexels.com/photos/5410400/pexels-photo-5410400.jpeg?auto=compress&cs=tinysrgb&w=800',
      cookTime: '30 min',
      difficulty: 'Easy',
      rating: 4.6,
      isFavorite: true,
      isAISuggested: true,
      description: 'Grilled cottage cheese with spices'
    },
    {
      id: '3',
      title: 'Biryani Special',
      image: 'https://images.pexels.com/photos/12737656/pexels-photo-12737656.jpeg?auto=compress&cs=tinysrgb&w=800',
      cookTime: '60 min',
      difficulty: 'Hard',
      rating: 4.9,
      isFavorite: false,
      description: 'Aromatic rice with tender meat'
    },
    {
      id: '4',
      title: 'Masala Dosa',
      image: 'https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=800',
      cookTime: '40 min',
      difficulty: 'Medium',
      rating: 4.7,
      isFavorite: false,
      description: 'Crispy South Indian crepe'
    },
    {
      id: '5',
      title: 'Dal Tadka',
      image: 'https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=800',
      cookTime: '25 min',
      difficulty: 'Easy',
      rating: 4.5,
      isFavorite: true,
      description: 'Comforting lentil curry'
    },
    {
      id: '6',
      title: 'Chole Bhature',
      image: 'https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg?auto=compress&cs=tinysrgb&w=800',
      cookTime: '50 min',
      difficulty: 'Medium',
      rating: 4.6,
      isFavorite: false,
      description: 'Spicy chickpeas with fluffy bread'
    }
  ]);

  const toggleFavorite = (id: string) => {
    setRecipes(recipes.map(recipe =>
      recipe.id === id ? { ...recipe, isFavorite: !recipe.isFavorite } : recipe
    ));
  };

  const toggleVoice = () => {
    setIsVoiceActive(!isVoiceActive);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-sage text-charcoal';
      case 'Medium': return 'bg-mango text-charcoal';
      case 'Hard': return 'bg-terracotta text-white';
      default: return 'bg-gray-200';
    }
  };

  const aiSuggestions = recipes.filter(r => r.isAISuggested);
  const otherRecipes = recipes.filter(r => !r.isAISuggested);

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream via-orange-50 to-yellow-50 pt-20 pb-24 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-charcoal mb-1">My Recipes</h1>
            <p className="text-gray-600">Discover delicious dishes</p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleVoice}
            className={`p-4 rounded-full shadow-lg transition-all ${
              isVoiceActive
                ? 'bg-gradient-to-br from-terracotta to-orange-600 animate-pulse'
                : 'bg-white hover:shadow-xl'
            }`}
          >
            <Mic className={`w-6 h-6 ${isVoiceActive ? 'text-white' : 'text-terracotta'}`} />
          </motion.button>
        </div>

        {isVoiceActive && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 p-4 bg-white rounded-2xl shadow-lg border-2 border-terracotta"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-terracotta to-orange-500 flex items-center justify-center animate-pulse">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-semibold text-charcoal">Rusi is listening...</p>
                <p className="text-sm text-gray-600">Ask me about any recipe!</p>
              </div>
            </div>
          </motion.div>
        )}

        {aiSuggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-orange-600" />
              <h2 className="text-xl font-bold text-charcoal">AI Suggestions for You</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aiSuggestions.map((recipe, index) => (
                <motion.div
                  key={recipe.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="relative group"
                >
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-400 via-yellow-400 to-orange-400 rounded-3xl opacity-75 group-hover:opacity-100 blur transition duration-300 animate-gradient"></div>

                  <div className="relative bg-white rounded-3xl overflow-hidden shadow-lg">
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={recipe.image}
                        alt={recipe.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute top-3 right-3 flex gap-2">
                        <motion.button
                          whileHover={{ scale: 1.2, rotate: 10 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => toggleFavorite(recipe.id)}
                          className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg"
                        >
                          <Heart
                            className={`w-5 h-5 ${recipe.isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
                          />
                        </motion.button>
                      </div>
                      <div className="absolute top-3 left-3">
                        <span className="px-3 py-1 bg-orange-500 text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          AI Pick
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="text-lg font-bold text-charcoal mb-2">{recipe.title}</h3>
                      <p className="text-sm text-gray-600 mb-3">{recipe.description}</p>

                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-600">{recipe.cookTime}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-semibold text-charcoal">{recipe.rating}</span>
                        </div>

                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(recipe.difficulty)}`}>
                          {recipe.difficulty}
                        </span>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
                      >
                        Try This Recipe
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        <div className="mb-4">
          <h2 className="text-xl font-bold text-charcoal flex items-center gap-2">
            <ChefHat className="w-5 h-5 text-terracotta" />
            All Recipes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {otherRecipes.map((recipe, index) => (
            <motion.div
              key={recipe.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={recipe.image}
                  alt={recipe.title}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-3 right-3 flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.2, rotate: 10 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => toggleFavorite(recipe.id)}
                    className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg"
                  >
                    <Heart
                      className={`w-5 h-5 ${recipe.isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
                    />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.2, rotate: 10 }}
                    whileTap={{ scale: 0.9 }}
                    className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg"
                  >
                    <Share2 className="w-5 h-5 text-gray-600" />
                  </motion.button>
                </div>
              </div>

              <div className="p-4">
                <h3 className="text-lg font-bold text-charcoal mb-2">{recipe.title}</h3>
                <p className="text-sm text-gray-600 mb-3">{recipe.description}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{recipe.cookTime}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-semibold text-charcoal">{recipe.rating}</span>
                  </div>

                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(recipe.difficulty)}`}>
                    {recipe.difficulty}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-10"
        >
          <div className="bg-white/90 backdrop-blur-md px-6 py-3 rounded-full shadow-2xl border border-orange-200">
            <p className="text-sm text-gray-700">
              <span className="font-semibold text-orange-600">{recipes.length}</span> recipes in your collection
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
