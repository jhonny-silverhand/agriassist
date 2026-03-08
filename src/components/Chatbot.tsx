import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useAppContext } from '../context/AppContext';
import { chatWithAssistant } from '../services/gemini';
import { ChatMessage, ProductDetails } from '../types';

interface ChatbotProps {
  contextProduct?: ProductDetails;
}

export const Chatbot: React.FC<ChatbotProps> = ({ contextProduct }) => {
  const { language } = useAppContext();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length === 0) {
      const initialMessage = language === 'en'
        ? (contextProduct 
            ? `Hello! I see you're looking at ${contextProduct.name}. How can I help you with it?` 
            : 'Hello! I am your gardening assistant. Ask me anything about plants, products, or pricing.')
        : (contextProduct
            ? `नमस्कार! मी पाहतोय की तुम्ही ${contextProduct.name} पाहत आहात. मी तुम्हाला कशी मदत करू शकतो?`
            : 'नमस्कार! मी तुमचा बागकाम सहाय्यक आहे. मला वनस्पती, उत्पादने किंवा किंमतीबद्दल काहीही विचारा.');
      
      setMessages([{ id: 'init', role: 'model', text: initialMessage }]);
    }
  }, [language, contextProduct]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { id: Date.now().toString(), role: 'user', text: input.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const historyForGemini = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      const responseText = await chatWithAssistant(userMessage.text, historyForGemini, language, contextProduct);
      
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText
      }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: language === 'en' ? 'Sorry, I encountered an error. Please try again.' : 'क्षमस्व, मला एक त्रुटी आली. कृपया पुन्हा प्रयत्न करा.'
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-w-2xl mx-auto bg-gray-50 rounded-t-3xl shadow-inner border-x border-t border-gray-200 overflow-hidden">
      {contextProduct && (
        <div className="bg-emerald-50 p-3 border-b border-emerald-100 flex items-center gap-3 text-sm text-emerald-800">
          <div className="w-8 h-8 rounded-full bg-emerald-200 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="font-medium truncate">
            {language === 'en' ? 'Discussing:' : 'चर्चा करत आहे:'} <span className="font-bold">{contextProduct.name}</span>
          </p>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === 'user' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'
            }`}>
              {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>
            
            <div className={`max-w-[75%] rounded-2xl p-4 ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-sm' 
                : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-sm'
            }`}>
              {msg.role === 'user' ? (
                <p className="whitespace-pre-wrap">{msg.text}</p>
              ) : (
                <div className="prose prose-sm max-w-none prose-emerald">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="bg-white rounded-2xl rounded-tl-sm p-4 shadow-sm border border-gray-100 flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
              <span className="text-sm text-gray-500">
                {language === 'en' ? 'Thinking...' : 'विचार करत आहे...'}
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex gap-2 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder={language === 'en' ? 'Type your message...' : 'तुमचा संदेश टाइप करा...'}
            className="flex-1 bg-gray-100 rounded-full px-6 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all text-gray-800 placeholder-gray-400"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-emerald-600 text-white rounded-full flex items-center justify-center hover:bg-emerald-700 disabled:opacity-50 disabled:hover:bg-emerald-600 transition-colors"
          >
            <Send className="w-5 h-5 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};
