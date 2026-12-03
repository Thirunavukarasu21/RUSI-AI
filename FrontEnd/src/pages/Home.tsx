import { useState, useEffect } from 'react';
import { Mic, Heart, Sparkles, Clock, Star, ArrowRight, ArrowLeft, ChefHat, Users, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { VoicePanel } from '../components/VoicePanel';
import RecipeGenerator from '../components/RecipeGenerator';
import axios from 'axios';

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

interface HomeProps {
  onOpenChat?: (message?: string) => void;
}

export default function Home({ onOpenChat }: HomeProps) {
  const [isVoicePanelOpen, setIsVoicePanelOpen] = useState(false);
  const [voicePanelPrompt, setVoicePanelPrompt] = useState<string | undefined>(undefined);
  const [username, setUsername] = useState<string>(() => {
    try {
      return localStorage.getItem('userName') || '';
    } catch {
      return '';
    }
  });
  const [aiSuggestions, setAiSuggestions] = useState<RecipeCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeCard | null>(null);
  const [detailedRecipe, setDetailedRecipe] = useState<any>(null);
  const [isGeneratingDetails, setIsGeneratingDetails] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.username) {
          setUsername(res.data.username);
        }
      } catch {
        // ignore fetch errors
      }
    };

    if (!username) {
      fetchUser();
    }
  }, [username]);

  useEffect(() => {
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

        setAiSuggestions(response.data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch AI suggestions');
      } finally {
        setLoading(false);
      }
    };

    fetchAISuggestions();
  }, []);

  const openVoicePanelWithPrompt = (prompt: string) => {
    setVoicePanelPrompt(prompt);
    setIsVoicePanelOpen(true);
  }

  const handleSwitchToChat = () => {
    setIsVoicePanelOpen(false);
    if (onOpenChat) {
      onOpenChat();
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

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-700';
      case 'Medium': return 'bg-yellow-100 text-yellow-700';
      case 'Hard': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-[url('/cookingbg.png')] bg-repeat bg-[size:250px] pt-20 pb-24">
      <VoicePanel
        isOpen={isVoicePanelOpen}
        onClose={() => { setIsVoicePanelOpen(false); setVoicePanelPrompt(undefined); }}
        onSwitchToChat={handleSwitchToChat}
        initialPrompt={voicePanelPrompt}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-6 sm:mb-8"
        >
          <div className="relative bg-gradient-to-r from-[#FF5200] to-red-600 rounded-3xl sm:rounded-[2.5rem] overflow-hidden shadow-2xl">
            <div className="absolute inset-0 bg-[url('https://images.pexels.com/photos/1640774/pexels-photo-1640774.jpeg?auto=compress&cs=tinysrgb&w=1200')] bg-cover bg-center opacity-20"></div>
            <div className="relative z-10 flex flex-row items-center justify-between p-6 sm:p-8 md:p-12">
              <div className="flex-1 text-left">
                <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                  <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight">Welcome,</h1>
                  <div className="mt-1">
                    <span className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-semibold text-yellow-200">{username || 'Guest'}</span>
                  </div>
                </motion.div>
              </div>
              <div className="ml-4 flex-shrink-0">
                <motion.div initial={{ opacity: 0, scale: 0.8, rotate: -10 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ delay: 0.3 }} className="mt-0 sm:mt-0">
                  <div className="w-36 h-36 sm:w-56 sm:h-56 md:w-80 md:h-80 lg:w-96 lg:h-96 relative">
                    <div className="absolute inset-0 bg-white/20 rounded-full animate-pulse"></div>
                    <img
                      src="/Untitled design (5).png"
                      alt="Chef Assistant"
                      className="w-full h-full object-contain animate-float"
                    />
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center mb-8 sm:mb-12 px-4"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsVoicePanelOpen(true)}
            className="group relative w-full sm:w-auto px-8 sm:px-12 py-5 sm:py-6 bg-gradient-to-r from-[#FF5200] via-red-500 to-[#FF5200] bg-size-200 bg-pos-0 hover:bg-pos-100 text-white rounded-full font-bold text-lg sm:text-xl shadow-2xl hover:shadow-[#FF5200]/50 transition-all duration-500 flex items-center justify-center gap-3 sm:gap-4"
          >
            <div className="absolute inset-0 rounded-full bg-[#FF5200] opacity-50 group-hover:opacity-75 transition-opacity"></div>
            <Mic className="w-6 h-6 sm:w-7 sm:h-7 relative z-10 group-hover:animate-bounce" />
            <span className="relative z-10">Start Voice Cooking</span>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-2 h-2 bg-green-400 rounded-full relative z-10"
            ></motion.div>
          </motion.button>
        </motion.div>

        <RecipeGenerator
          onOpenVoice={(recipeText: string) => openVoicePanelWithPrompt(recipeText)}
          onOpenChat={onOpenChat}
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mb-8 sm:mb-12"
        >
          {/* UPDATED: Card background is now a subtle gradient */}
          <div className="bg-gradient-to-r from-orange-100/80 to-red-100/80 backdrop-blur-sm p-4 sm:p-6 rounded-2xl shadow-lg mb-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-charcoal flex items-center gap-2">
                {/* UPDATED: Icon color to match gradient theme */}
                <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 text-orange-600" />
                <span className="hidden xs:inline">AI Suggestions for You</span>
                <span className="xs:hidden">AI Suggestions</span>
              </h2>
              {/* UPDATED: Button text is now a gradient */}
              <motion.button
                whileHover={{ x: 5 }}
                className="font-semibold flex items-center gap-1 hover:gap-2 transition-all text-sm sm:text-base text-orange-600"
              >
                <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  View All
                </span>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </motion.button>
            </div>
          </div>

          {loading ? (
            <div className="text-center text-xl font-semibold text-gray-700">Loading AI suggestions...</div>
          ) : error ? (
            <div className="text-center text-xl font-semibold text-red-600">Error: {error}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {Array.isArray(aiSuggestions) && aiSuggestions.map((recipe, index) => (
                <motion.div
                  key={recipe.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + index * 0.1 }}
                  whileHover={{ y: -8 }}
                  className="relative group cursor-pointer"
                >
                  <div className="absolute -inset-1 bg-gradient-to-r from-[#FF5200] via-red-500 to-pink-500 rounded-3xl opacity-75 group-hover:opacity-100 blur group-hover:blur-md transition duration-300 animate-gradient"></div>
                  <div className="relative bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl">
                    <div className="relative h-48 sm:h-56">
                      <img
                        src={recipe.image}
                        alt={recipe.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 bg-gradient-to-r from-[#FF5200] to-red-500 text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          AI Pick
                        </span>
                      </div>
                      <div className="absolute top-4 right-4">
                        <motion.button
                          whileHover={{ scale: 1.2, rotate: 10 }}
                          whileTap={{ scale: 0.9 }}
                          className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg"
                        >
                          <Heart className="w-5 h-5 text-red-500" />
                        </motion.button>
                      </div>
                      <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4">
                        <h3 className="text-white font-bold text-lg sm:text-xl mb-2">{recipe.title}</h3>
                        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(recipe.difficulty)}`}>
                            {recipe.difficulty}
                          </span>
                          <div className="flex items-center gap-1 text-white">
                            <Clock className="w-4 h-4" />
                            <span className="text-sm font-medium">{recipe.cookTime}</span>
                          </div>
                          <div className="flex items-center gap-1 text-yellow-300">
                            <Star className="w-4 h-4 fill-yellow-300" />
                            <span className="text-sm font-bold">{recipe.rating}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 sm:p-5">
                      <motion.button
                        onClick={() => handleTryThisRecipe(recipe)}
                        disabled={isGeneratingDetails && selectedRecipe?.id === recipe.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full py-3 bg-gradient-to-r from-[#FF5200] to-red-500 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all text-sm sm:text-base"
                      >
                        {isGeneratingDetails && selectedRecipe?.id === recipe.id ? 'Generating...' : 'Try This Recipe'}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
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
                  onClick={() => {
                    if (openVoicePanelWithPrompt && detailedRecipe) {
                      const recipeText = `I'd like to talk about the recipe: ${detailedRecipe.title}.\n\nIngredients:\n${detailedRecipe.ingredients.join('\n')}\n\nInstructions:\n${detailedRecipe.instructions.map((step: string, i: number) => `${i + 1}. ${step}`).join('\n')}`;
                      openVoicePanelWithPrompt(recipeText);
                    }
                  }}
                  className="flex-1 py-3 px-4 sm:px-6 bg-gradient-to-br from-orange-400 to-red-400 text-white font-semibold rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:scale-105 text-sm sm:text-base"
                >
                  Switch to Voice Mode
                </button>
                <button
                  onClick={() => {
                    if (onOpenChat && detailedRecipe) {
                      const recipeText = `I'd like to talk about the recipe: ${detailedRecipe.title}.\n\nIngredients:\n${detailedRecipe.ingredients.join('\n')}\n\nInstructions:\n${detailedRecipe.instructions.map((step: string, i: number) => `${i + 1}. ${step}`).join('\n')}`;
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
        </div>
      )}
    </div>
  );
}