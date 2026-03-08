import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { Scanner } from './components/Scanner';
import { ProductResult } from './components/ProductResult';
import { HistoryView } from './components/HistoryView';
import { Chatbot } from './components/Chatbot';
import { ProductDetails } from './types';

function AppContent() {
  const [currentTab, setCurrentTab] = useState<'scan' | 'history' | 'chat'>('scan');
  const [selectedProduct, setSelectedProduct] = useState<ProductDetails | null>(null);

  const handleProductResult = (product: ProductDetails) => {
    setSelectedProduct(product);
  };

  const handleBackToScanner = () => {
    setSelectedProduct(null);
  };

  const handleAskAssistant = (product: ProductDetails) => {
    setSelectedProduct(product);
    setCurrentTab('chat');
  };

  const handleSelectHistoryItem = (product: ProductDetails) => {
    setSelectedProduct(product);
    setCurrentTab('scan');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header />
      
      <main className="flex-1 overflow-y-auto pb-20">
        {currentTab === 'scan' && (
          selectedProduct ? (
            <ProductResult 
              product={selectedProduct} 
              onBack={handleBackToScanner} 
              onAskAssistant={handleAskAssistant}
            />
          ) : (
            <Scanner onResult={handleProductResult} />
          )
        )}

        {currentTab === 'history' && (
          <HistoryView onSelectProduct={handleSelectHistoryItem} />
        )}

        {currentTab === 'chat' && (
          <Chatbot contextProduct={selectedProduct || undefined} />
        )}
      </main>

      <BottomNav currentTab={currentTab} setCurrentTab={setCurrentTab} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
