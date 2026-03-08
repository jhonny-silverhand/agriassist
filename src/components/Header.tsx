import React from 'react';
import { Leaf, Languages } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export const Header: React.FC = () => {
  const { language, setLanguage } = useAppContext();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'mr' : 'en');
  };

  return (
    <header className="bg-emerald-600 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <Leaf className="w-6 h-6" />
        <h1 className="text-xl font-semibold tracking-tight">
          {language === 'en' ? 'AgriAssist' : 'कृषी सहाय्यक'}
        </h1>
      </div>
      <button
        onClick={toggleLanguage}
        className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 px-3 py-1.5 rounded-full transition-colors text-sm font-medium"
      >
        <Languages className="w-4 h-4" />
        {language === 'en' ? 'मराठी' : 'English'}
      </button>
    </header>
  );
};
