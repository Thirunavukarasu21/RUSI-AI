import { useState } from 'react';
import { Heart, Filter, Clock, Star, Trash2, Share2, ChefHat, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FavoriteRecipe {
  id: string;
  title: string;
  image: string;
  cuisine: string;
  prepTime: string;
  dietary: string[];
  rating: number;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export default function Favorites() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedCuisine, setSelectedCuisine] = useState<string>('all');
  const [selectedDietary, setSelectedDietary] = useState<string>('all');
  const [selectedTime, setSelectedTime] = useState<string>('all');

  const [favorites, setFavorites] = useState<FavoriteRecipe[]>([
    {
      id: '1',
      title: 'Butter Chicken',
      image: 'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=800',
      cuisine: 'North Indian',
      prepTime: '45 min',
      dietary: ['Non-Veg'],
      rating: 4.8,
      description: 'Creamy tomato-based chicken curry',
      difficulty: 'Medium'
    },
    {
      id: '2',
      title: 'Paneer Tikka',
      image: 'https://images.pexels.com/photos/5410400/pexels-photo-5410400.jpeg?auto=compress&cs=tinysrgb&w=800',
      cuisine: 'North Indian',
      prepTime: '30 min',
      dietary: ['Vegetarian'],
      rating: 4.6,
      description: 'Grilled cottage cheese with aromatic spices',
      difficulty: 'Easy'
    },
    {
      id: '3',
      title: 'Dal Tadka',
      image: 'https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=800',
      cuisine: 'North Indian',
      prepTime: '25 min',
      dietary: ['Vegan', 'Gluten-Free'],
      rating: 4.5,
      description: 'Tempered lentils with aromatic spices',
      difficulty: 'Easy'
    },
    {
      id: '4',
      title: 'Masala Dosa',
      image: 'https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=800',
      cuisine: 'South Indian',
      prepTime: '40 min',
      dietary: ['Vegan'],
      rating: 4.7,
      description: 'Crispy rice crepe with spiced potato filling',
      difficulty: 'Medium'
    },
    {
      id: '5',
      title: 'Palak Paneer',
      image: 'https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg?auto=compress&cs=tinysrgb&w=800',
      cuisine: 'North Indian',
      prepTime: '35 min',
      dietary: ['Vegetarian'],
      rating: 4.6,
      description: 'Cottage cheese in creamy spinach gravy',
      difficulty: 'Medium'
    },
    {
      id: '6',
      title: 'Samosa',
      image: 'https://images.pexels.com/photos/4449068/pexels-photo-4449068.jpeg?auto=compress&cs=tinysrgb&w=800',
      cuisine: 'North Indian',
      prepTime: '50 min',
      dietary: ['Vegan'],
      rating: 4.9,
      description: 'Crispy pastry filled with spiced potatoes',
      difficulty: 'Medium'
    }
  ]);

  const removeFavorite = (id: string) => {
    setFavorites(favorites.filter(fav => fav.id !== id));
  };

  const cuisines = ['all', ...new Set(favorites.map(f => f.cuisine))];
  const dietaryOptions = ['all', 'Vegetarian', 'Vegan', 'Non-Veg', 'Gluten-Free'];
  const timeOptions = [
    { label: 'All', value: 'all' },
    { label: 'Under 30 min', value: '30' },
    { label: 'Under 45 min', value: '45' },
    { label: '45+ min', value: '45+' }
  ];

  const filteredFavorites = favorites.filter(fav => {
    const cuisineMatch = selectedCuisine === 'all' || fav.cuisine === selectedCuisine;
    const dietaryMatch = selectedDietary === 'all' || fav.dietary.includes(selectedDietary);

    let timeMatch = true;
    if (selectedTime !== 'all') {
      const prepMinutes = parseInt(fav.prepTime);
      if (selectedTime === '30') timeMatch = prepMinutes <= 30;
      else if (selectedTime === '45') timeMatch = prepMinutes <= 45;
      else if (selectedTime === '45+') timeMatch = prepMinutes > 45;
    }

    return cuisineMatch && dietaryMatch && timeMatch;
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-sage/20 text-green-700';
      case 'Medium': return 'bg-mango/20 text-orange-700';
      case 'Hard': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-yellow-50 pt-20 pb-24 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-charcoal mb-1 flex items-center gap-2">
              <Heart className="w-8 h-8 fill-red-500 text-red-500" />
              My Favorites
            </h1>
            <p className="text-gray-600">{filteredFavorites.length} recipes you love</p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setFilterOpen(!filterOpen)}
            className="p-4 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all"
          >
            <Filter className="w-6 h-6 text-terracotta" />
          </motion.button>
        </div>

        <AnimatePresence>
          {filterOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 bg-white rounded-3xl shadow-xl overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg text-charcoal flex items-center gap-2">
                    <Filter className="w-5 h-5 text-terracotta" />
                    Filter Recipes
                  </h3>
                  <motion.button
                    whileHover={{ rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setFilterOpen(false)}
                    className="p-2 hover:bg-gray-100 rounded-full transition-all"
                  >
                    <X className="w-5 h-5 text-gray-600" />
                  </motion.button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">Cuisine</label>
                    <div className="flex flex-wrap gap-2">
                      {cuisines.map(cuisine => (
                        <motion.button
                          key={cuisine}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedCuisine(cuisine)}
                          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                            selectedCuisine === cuisine
                              ? 'bg-gradient-to-r from-terracotta to-orange-500 text-white shadow-lg'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {cuisine === 'all' ? 'All Cuisines' : cuisine}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">Dietary Preference</label>
                    <div className="flex flex-wrap gap-2">
                      {dietaryOptions.map(diet => (
                        <motion.button
                          key={diet}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedDietary(diet)}
                          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                            selectedDietary === diet
                              ? 'bg-gradient-to-r from-sage to-green-400 text-white shadow-lg'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {diet === 'all' ? 'All Diets' : diet}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">Prep Time</label>
                    <div className="flex flex-wrap gap-2">
                      {timeOptions.map(time => (
                        <motion.button
                          key={time.value}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedTime(time.value)}
                          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                            selectedTime === time.value
                              ? 'bg-gradient-to-r from-mango to-yellow-400 text-charcoal shadow-lg'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {time.label}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {(selectedCuisine !== 'all' || selectedDietary !== 'all' || selectedTime !== 'all') && (
                    <motion.button
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setSelectedCuisine('all');
                        setSelectedDietary('all');
                        setSelectedTime('all');
                      }}
                      className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-charcoal rounded-xl font-semibold transition-all"
                    >
                      Clear All Filters
                    </motion.button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {filteredFavorites.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-pink-200 to-orange-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-12 h-12 text-red-400" />
            </div>
            <h3 className="text-2xl font-bold text-charcoal mb-2">No favorites yet</h3>
            <p className="text-gray-600 mb-6">Start adding recipes you love!</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-3 bg-gradient-to-r from-terracotta to-orange-500 text-white rounded-xl font-semibold shadow-lg"
            >
              Explore Recipes
            </motion.button>
          </motion.div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            <AnimatePresence>
              {filteredFavorites.map((recipe, index) => (
                <motion.div
                  key={recipe.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8, rotate: -10 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className={`bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 ${
                    viewMode === 'list' ? 'flex' : ''
                  }`}
                >
                  <div className={`relative overflow-hidden ${viewMode === 'list' ? 'w-48 h-48' : 'h-48'}`}>
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
                  </div>

                  <div className={`p-4 ${viewMode === 'list' ? 'flex-1' : ''}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-lg font-bold text-charcoal">{recipe.title}</h3>
                        <p className="text-sm text-gray-600">{recipe.description}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded-full">
                        {recipe.cuisine}
                      </span>
                      {recipe.dietary.map(diet => (
                        <span key={diet} className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                          {diet}
                        </span>
                      ))}
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getDifficultyColor(recipe.difficulty)}`}>
                        {recipe.difficulty}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">{recipe.prepTime}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-semibold text-charcoal">{recipe.rating}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex-1 py-2 bg-gradient-to-r from-terracotta to-orange-500 text-white rounded-xl font-semibold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                      >
                        <ChefHat className="w-4 h-4" />
                        Cook Now
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-2 bg-blue-50 hover:bg-blue-100 rounded-xl transition-all"
                      >
                        <Share2 className="w-5 h-5 text-blue-600" />
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => removeFavorite(recipe.id)}
                        className="p-2 bg-red-50 hover:bg-red-100 rounded-xl transition-all"
                      >
                        <Trash2 className="w-5 h-5 text-red-600" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="fixed bottom-6 right-6 z-10"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="p-4 bg-gradient-to-br from-pink-500 to-red-500 rounded-full shadow-2xl text-white hover:shadow-pink-300 transition-all"
          >
            <Sparkles className="w-6 h-6" />
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}
