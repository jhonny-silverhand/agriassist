import React, { useState, useRef } from 'react';
import { Upload, Camera, Loader2, Image as ImageIcon } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { analyzeProductImage } from '../services/gemini';
import { ProductDetails } from '../types';

interface ScannerProps {
  onResult: (result: ProductDetails) => void;
}

export const Scanner: React.FC<ScannerProps> = ({ onResult }) => {
  const { language, addToHistory } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        // Extract base64 data without the prefix
        const base64Data = base64String.split(',')[1];

        try {
          const result = await analyzeProductImage(base64Data, file.type, language);
          const productDetails: ProductDetails = {
            id: Date.now().toString(),
            timestamp: Date.now(),
            imageUrl: base64String,
            ...result,
          };
          addToHistory(productDetails);
          onResult(productDetails);
        } catch (err) {
          console.error('Error analyzing image:', err);
          setError(language === 'en' ? 'Failed to analyze image. Please try again.' : 'चित्र विश्लेषित करण्यात अयशस्वी. कृपया पुन्हा प्रयत्न करा.');
        } finally {
          setLoading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError(language === 'en' ? 'Error reading file.' : 'फाइल वाचताना त्रुटी.');
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 h-full min-h-[60vh]">
      <div className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-md text-center border border-emerald-100">
        <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <ImageIcon className="w-12 h-12 text-emerald-600" />
        </div>
        
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {language === 'en' ? 'Identify Product' : 'उत्पादन ओळखा'}
        </h2>
        <p className="text-gray-500 mb-8">
          {language === 'en' 
            ? 'Take a photo of a gardening product or its barcode to get pricing details.' 
            : 'किंमतीचे तपशील मिळवण्यासाठी बागकाम उत्पादनाचा किंवा त्याच्या बारकोडचा फोटो घ्या.'}
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <button
            onClick={() => cameraInputRef.current?.click()}
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-70"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Camera className="w-6 h-6" />}
            {loading 
              ? (language === 'en' ? 'Analyzing...' : 'विश्लेषण करत आहे...') 
              : (language === 'en' ? 'Take Photo' : 'फोटो काढा')}
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-70"
          >
            <Upload className="w-6 h-6" />
            {language === 'en' ? 'Upload Image' : 'चित्र अपलोड करा'}
          </button>
        </div>

        <input
          type="file"
          accept="image/*"
          capture="environment"
          ref={cameraInputRef}
          className="hidden"
          onChange={handleFileChange}
        />
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
};
