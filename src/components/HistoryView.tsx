import React from 'react';
import { Clock, Trash2, ChevronRight } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { ProductDetails } from '../types';

interface HistoryViewProps {
  onSelectProduct: (product: ProductDetails) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ onSelectProduct }) => {
  const { language, history, clearHistory } = useAppContext();

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400">
        <Clock className="w-16 h-16 mb-4 opacity-50" />
        <p className="text-lg font-medium">
          {language === 'en' ? 'No history yet' : 'अद्याप कोणताही इतिहास नाही'}
        </p>
        <p className="text-sm">
          {language === 'en' ? 'Scan items to see them here' : 'येथे पाहण्यासाठी आयटम स्कॅन करा'}
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {language === 'en' ? 'Scan History' : 'स्कॅन इतिहास'}
        </h2>
        <button
          onClick={clearHistory}
          className="flex items-center gap-2 text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium"
        >
          <Trash2 className="w-4 h-4" />
          {language === 'en' ? 'Clear All' : 'सर्व साफ करा'}
        </button>
      </div>

      <div className="space-y-4">
        {history.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelectProduct(item)}
            className="w-full bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all flex items-center gap-4 text-left group"
          >
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.name}
                className="w-16 h-16 rounded-xl object-cover bg-gray-100"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-16 h-16 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-500">
                <Clock className="w-8 h-8" />
              </div>
            )}
            
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-800 truncate text-lg mb-1">
                {item.name}
              </h3>
              <div className="flex items-center gap-3 text-sm text-gray-500">
                <span className="font-medium text-emerald-600">{item.wholesalePrice}</span>
                <span>•</span>
                <span>{new Date(item.timestamp).toLocaleDateString(language === 'en' ? 'en-US' : 'mr-IN', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}</span>
              </div>
            </div>

            <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-emerald-500 transition-colors" />
          </button>
        ))}
      </div>
    </div>
  );
};
