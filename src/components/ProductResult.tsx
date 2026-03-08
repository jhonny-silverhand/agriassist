import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, ArrowLeft, MessageCircle, IndianRupee, Tag, Info } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { ProductDetails } from '../types';

interface ProductResultProps {
  product: ProductDetails;
  onBack: () => void;
  onAskAssistant: (product: ProductDetails) => void;
}

export const ProductResult: React.FC<ProductResultProps> = ({ product, onBack, onAskAssistant }) => {
  const { language } = useAppContext();
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const handleSpeak = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(product.analysisText);
    utterance.lang = language === 'mr' ? 'mr-IN' : 'en-US';
    utterance.rate = 0.9; // Slightly slower for clarity
    
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  };

  return (
    <div className="p-4 pb-24 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-emerald-600 font-medium mb-6 hover:text-emerald-700 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        {language === 'en' ? 'Back to Scanner' : 'स्कॅनरवर परत जा'}
      </button>

      <div className="bg-white rounded-3xl shadow-lg overflow-hidden border border-emerald-50">
        {product.imageUrl && (
          <div className="h-48 w-full bg-gray-100 relative">
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <h2 className="absolute bottom-4 left-4 right-4 text-2xl font-bold text-white drop-shadow-md">
              {product.name}
            </h2>
          </div>
        )}

        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <button
              onClick={handleSpeak}
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all ${
                isPlaying 
                  ? 'bg-emerald-100 text-emerald-700 shadow-inner' 
                  : 'bg-emerald-600 text-white shadow-md hover:bg-emerald-700 hover:shadow-lg active:scale-95'
              }`}
            >
              {isPlaying ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              {language === 'en' 
                ? (isPlaying ? 'Stop Audio' : 'Read Aloud') 
                : (isPlaying ? 'ऑडिओ थांबवा' : 'मोठ्याने वाचा')}
            </button>

            <button
              onClick={() => onAskAssistant(product)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full font-medium hover:bg-blue-100 transition-colors shadow-sm active:scale-95"
            >
              <MessageCircle className="w-5 h-5" />
              {language === 'en' ? 'Ask Assistant' : 'सहाय्यकाला विचारा'}
            </button>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex items-center gap-4">
              <div className="bg-emerald-100 p-3 rounded-xl text-emerald-600">
                <IndianRupee className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">
                  {language === 'en' ? 'Wholesale Price' : 'घाऊक किंमत'}
                </p>
                <p className="text-xl font-bold text-gray-800">{product.wholesalePrice}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-orange-50 rounded-2xl p-4 border border-orange-100">
                <div className="flex items-center gap-2 text-orange-600 mb-1">
                  <Tag className="w-4 h-4" />
                  <p className="text-xs font-bold uppercase tracking-wider">
                    {language === 'en' ? 'Min Retail' : 'किमान किरकोळ'}
                  </p>
                </div>
                <p className="text-lg font-bold text-gray-800">{product.retailMinPrice}</p>
              </div>

              <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
                <div className="flex items-center gap-2 text-blue-600 mb-1">
                  <Tag className="w-4 h-4" />
                  <p className="text-xs font-bold uppercase tracking-wider">
                    {language === 'en' ? 'Max Retail' : 'कमाल किरकोळ'}
                  </p>
                </div>
                <p className="text-lg font-bold text-gray-800">{product.retailMaxPrice}</p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="flex items-center gap-2 text-gray-700 mb-2">
                <Info className="w-5 h-5 text-emerald-500" />
                <h3 className="font-semibold text-lg">
                  {language === 'en' ? 'Description' : 'वर्णन'}
                </h3>
              </div>
              <p className="text-gray-600 leading-relaxed">
                {product.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
