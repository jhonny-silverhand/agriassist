import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, ProductDetails } from '../types';

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  history: ProductDetails[];
  addToHistory: (product: ProductDetails) => void;
  clearHistory: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [history, setHistory] = useState<ProductDetails[]>(() => {
    const saved = localStorage.getItem('gardening_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('gardening_history', JSON.stringify(history));
  }, [history]);

  const addToHistory = (product: ProductDetails) => {
    setHistory(prev => [product, ...prev]);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <AppContext.Provider value={{ language, setLanguage, history, addToHistory, clearHistory }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
