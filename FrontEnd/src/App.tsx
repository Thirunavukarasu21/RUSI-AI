import { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import Header from './components/Header';
import Chatbot from './components/Chatbot';
import { VoicePanel } from './components/VoicePanel';
import IngredientSelection from './components/IngredientSelection';
import EquipmentSelection from './components/EquipmentSelection';
import Home from './pages/Home';
import Inventory from './pages/Inventory';
import ShoppingList from './pages/ShoppingList';
import Recipes from './pages/Recipes';
import Favorites from './pages/Favorites';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { addIngredient, getIngredients, Ingredient } from './lib/localDb';

type IngredientCategory = Ingredient['category'];

interface CustomIngredient {
  name: string;
  category: string;
}

function App() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isVoicePanelOpen, setIsVoicePanelOpen] = useState(false);
  const [voicePanelPrompt, setVoicePanelPrompt] = useState<string | undefined>(undefined);
  const [initialChatMessage, setInitialChatMessage] = useState<string | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState('inventory');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState<'ingredients' | 'equipment'>('ingredients');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const authStatus = localStorage.getItem('isAuthenticated');
    setIsAuthenticated(authStatus === 'true');

    if (authStatus === 'true') {
        const onboardingComplete = localStorage.getItem('onboardingComplete');
        if (onboardingComplete !== 'true') {
            setShowOnboarding(true);
            setOnboardingStep('ingredients');
        }
    }
    setLoading(false);
  }, []);

  const toggleNav = () => setIsNavOpen(!isNavOpen);
  const toggleChat = (message?: string) => {
    if (message) {
      setInitialChatMessage(message);
    } else {
      setInitialChatMessage(undefined);
    }
    setIsChatOpen(!isChatOpen);
  };
  const handleNavigate = (page: string) => setCurrentPage(page);
  
  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setShowOnboarding(false);
    setCurrentPage('home');
  };

  const handleSignupSuccess = () => {
    setIsAuthenticated(true);
    setShowOnboarding(true);
    setOnboardingStep('ingredients');
  };

  const handleSwitchToSignup = () => {
    setAuthMode('signup');
  };

  const handleSwitchToLogin = () => {
    setAuthMode('login');
  };

  const handleSwitchToChat = () => {
    setIsVoicePanelOpen(false);
    toggleChat();
  };

  const openVoicePanelWithPrompt = (prompt: string) => {
    setVoicePanelPrompt(prompt);
    setIsVoicePanelOpen(true);
  }

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userPhone');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    localStorage.removeItem('hasSelectedIngredients');
    localStorage.removeItem('selectedIngredients');
    localStorage.removeItem('kitchenEquipment');
    localStorage.removeItem('onboardingComplete');
    
    localStorage.removeItem('localdb:meals');
    localStorage.removeItem('localdb:shopping_lists');
    localStorage.removeItem('localdb:shopping_items');
    localStorage.removeItem('localdb:ingredients');
    
    setIsAuthenticated(false);
    setShowOnboarding(false);
    setAuthMode('login');
    setCurrentPage('inventory');
    setIsNavOpen(false);
    setIsChatOpen(false);
  };

  const handleDemoLogin = async () => {
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('userPhone', 'demo');
    localStorage.setItem('hasSelectedIngredients', 'true');
    localStorage.setItem('onboardingComplete', 'true');
    
    const demoIngredients = [
      { name: 'Tomatoes', category: 'vegetables' as const, quantity: '5', unit: 'unit' },
      { name: 'Onions', category: 'vegetables' as const, quantity: '3', unit: 'unit' },
      { name: 'Garlic', category: 'vegetables' as const, quantity: '1', unit: 'head' },
      { name: 'Chicken', category: 'protein' as const, quantity: '500', unit: 'g' },
      { name: 'Rice', category: 'grains' as const, quantity: '1', unit: 'kg' },
      { name: 'Paneer', category: 'protein' as const, quantity: '200', unit: 'g' },
      { name: 'Milk', category: 'dairy' as const, quantity: '1', unit: 'l' },
      { name: 'Ginger', category: 'spices' as const, quantity: '50', unit: 'g' },
      { name: 'Turmeric', category: 'spices' as const, quantity: '1', unit: 'tbsp' },
      { name: 'Olive Oil', category: 'other' as const, quantity: '250', unit: 'ml' },
    ];

    await Promise.all(demoIngredients.map(ingredient => addIngredient(ingredient)));

    setIsAuthenticated(true);
    setShowOnboarding(false);
    setCurrentPage('home');
  };

  const handleIngredientSelectionComplete = async (selectedIngredients: string[], customIngredients?: CustomIngredient[]) => {
    localStorage.setItem('selectedIngredients', JSON.stringify(selectedIngredients));
    localStorage.setItem('hasSelectedIngredients', 'true');
    
    const currentIngredients = await getIngredients();
    const existingNames = currentIngredients.map(ing => ing.name.toLowerCase());

    const ingredientMap: { [key: string]: { name: string; category: IngredientCategory } } = {
      '1': { name: 'Tomatoes', category: 'vegetables' },
      '2': { name: 'Onions', category: 'vegetables' },
      '3': { name: 'Garlic', category: 'vegetables' },
      '4': { name: 'Potatoes', category: 'vegetables' },
      '5': { name: 'Carrots', category: 'vegetables' },
      '6': { name: 'Bell Peppers', category: 'vegetables' },
      '7': { name: 'Spinach', category: 'vegetables' },
      '8': { name: 'Broccoli', category: 'vegetables' },
      '9': { name: 'Cauliflower', category: 'vegetables' },
      '10': { name: 'Eggplant', category: 'vegetables' },
      '11': { name: 'Bananas', category: 'fruits' },
      '12': { name: 'Apples', category: 'fruits' },
      '13': { name: 'Oranges', category: 'fruits' },
      '14': { name: 'Lemons', category: 'fruits' },
      '15': { name: 'Mangoes', category: 'fruits' },
      '16': { name: 'Grapes', category: 'fruits' },
      '17': { name: 'Strawberries', category: 'fruits' },
      '18': { name: 'Avocados', category: 'fruits' },
      '19': { name: 'Chicken', category: 'protein' },
      '20': { name: 'Beef', category: 'protein' },
      '21': { name: 'Fish', category: 'protein' },
      '22': { name: 'Eggs', category: 'protein' },
      '23': { name: 'Paneer', category: 'protein' },
      '24': { name: 'Tofu', category: 'protein' },
      '25': { name: 'Lentils', category: 'protein' },
      '26': { name: 'Chickpeas', category: 'protein' },
      '27': { name: 'Rice', category: 'grains' },
      '28': { name: 'Wheat Flour', category: 'grains' },
      '29': { name: 'Pasta', category: 'grains' },
      '30': { name: 'Bread', category: 'grains' },
      '31': { name: 'Oats', category: 'grains' },
      '32': { name: 'Quinoa', category: 'grains' },
      '33': { name: 'Milk', category: 'dairy' },
      '34': { name: 'Cheese', category: 'dairy' },
      '35': { name: 'Yogurt', category: 'dairy' },
      '36': { name: 'Butter', category: 'dairy' },
      '37': { name: 'Cream', category: 'dairy' },
      '38': { name: 'Ginger', category: 'spices' },
      '39': { name: 'Turmeric', category: 'spices' },
      '40': { name: 'Cumin', category: 'spices' },
      '41': { name: 'Coriander', category: 'spices' },
      '42': { name: 'Basil', category: 'spices' },
      '43': { name: 'Oregano', category: 'spices' },
      '44': { name: 'Chili Powder', category: 'spices' },
      '45': { name: 'Black Pepper', category: 'spices' },
      '46': { name: 'Olive Oil', category: 'other' },
      '47': { name: 'Coconut Oil', category: 'other' },
      '48': { name: 'Honey', category: 'other' },
      '49': { name: 'Nuts', category: 'other' },
      '50': { name: 'Seeds', category: 'other' },
    };

    for (const ingredientId of selectedIngredients) {
      const ingredient = ingredientMap[ingredientId];
      if (ingredient && !existingNames.includes(ingredient.name.toLowerCase())) {
        await addIngredient({
          name: ingredient.name,
          quantity: '1',
          unit: 'unit',
          category: ingredient.category
        });
        existingNames.push(ingredient.name.toLowerCase());
      }
    }

    if (customIngredients && customIngredients.length > 0) {
      for (const customIngredient of customIngredients) {
        if (!existingNames.includes(customIngredient.name.toLowerCase())) {
            await addIngredient({
              name: customIngredient.name,
              quantity: '1',
              unit: 'unit',
              category: customIngredient.category as IngredientCategory
            });
            existingNames.push(customIngredient.name.toLowerCase());
        }
      }
    }
    
    setOnboardingStep('equipment');
  };

  const handleEquipmentSelectionComplete = async (selectedEquipment: string[]) => {
    localStorage.setItem('kitchenEquipment', JSON.stringify(selectedEquipment));
    localStorage.setItem('onboardingComplete', 'true');
    setShowOnboarding(false);
    setCurrentPage('home');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'inventory':
        return <Inventory onOpenChat={toggleChat} />;
      case 'shopping-list':
        return <ShoppingList />;
      case 'recipes':
        return <Recipes />;
      case 'favorites':
        return <Favorites />;
      case 'home':
      default:
        return <Home onOpenChat={toggleChat} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center">
        <div className="text-terracotta text-xl font-semibold">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (authMode === 'signup') {
      return (
        <Signup 
          onSignupSuccess={handleSignupSuccess} 
          onSwitchToLogin={handleSwitchToLogin} 
        />
      );
    }
    return (
      <Login 
        onLoginSuccess={handleLoginSuccess} 
        onDemoLogin={handleDemoLogin}
        onSwitchToSignup={handleSwitchToSignup}
      />
    );
  }

  if (showOnboarding) {
    if (onboardingStep === 'ingredients') {
        return <IngredientSelection onComplete={handleIngredientSelectionComplete} isInitialSetup={true} />;
    }
    if (onboardingStep === 'equipment') {
        return <EquipmentSelection onComplete={handleEquipmentSelectionComplete} />;
    }
  }

  const isDemoAccount = localStorage.getItem('userPhone') === 'demo';

  return (
    <>
      <Header 
        isNavOpen={isNavOpen} 
        onToggleNav={toggleNav} 
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />
       <VoicePanel
        isOpen={isVoicePanelOpen}
        onClose={() => { setIsVoicePanelOpen(false); setVoicePanelPrompt(undefined); }}
        onSwitchToChat={handleSwitchToChat}
        initialPrompt={voicePanelPrompt}
      />
      {isDemoAccount && (
        <div className="fixed top-16 left-1/2 transform -translate-x-1/2 z-40 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full shadow-lg">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            Demo Account - Try all features!
          </div>
        </div>
      )}
      {renderPage()}
      <Chatbot isOpen={isChatOpen} onToggle={toggleChat} initialMessage={initialChatMessage} />
    </>
  );
}

export default App;