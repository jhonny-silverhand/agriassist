import React from 'react';
import { Camera, History, MessageSquare } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

interface BottomNavProps {
  currentTab: 'scan' | 'history' | 'chat';
  setCurrentTab: (tab: 'scan' | 'history' | 'chat') => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, setCurrentTab }) => {
  const { language } = useAppContext();

  const tabs = [
    { id: 'scan', icon: Camera, labelEn: 'Scan', labelMr: 'स्कॅन' },
    { id: 'history', icon: History, labelEn: 'History', labelMr: 'इतिहास' },
    { id: 'chat', icon: MessageSquare, labelEn: 'Assistant', labelMr: 'सहाय्यक' },
  ] as const;

  return (
    <nav className="bg-white border-t border-gray-200 fixed bottom-0 w-full pb-safe">
      <div className="flex justify-around items-center p-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className={`flex flex-col items-center p-2 w-20 transition-colors ${
                isActive ? 'text-emerald-600' : 'text-gray-500 hover:text-emerald-500'
              }`}
            >
              <div className={`p-1.5 rounded-full ${isActive ? 'bg-emerald-100' : ''}`}>
                <Icon className="w-6 h-6" />
              </div>
              <span className="text-xs mt-1 font-medium">
                {language === 'en' ? tab.labelEn : tab.labelMr}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
