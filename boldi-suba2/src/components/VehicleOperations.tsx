import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Plus, List, LogOut } from 'lucide-react';
import VehicleEntry from './VehicleEntry';
import VehicleExit from './VehicleExit';
import VehicleList from './VehicleList';

interface VehicleOperationsProps {
  onNavigate: (page: string) => void;
}

export default function VehicleOperations({ onNavigate }: VehicleOperationsProps) {
  const { settings } = useApp();
  const [activeTab, setActiveTab] = useState<'entry' | 'exit' | 'list'>('entry');
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile device
  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const tabs = [
    { id: 'entry', label: 'Araç Girişi', icon: Plus },
    { id: 'exit', label: 'Araç Çıkışı', icon: LogOut },
    { id: 'list', label: 'Kayıt Listeleme', icon: List }
  ];

  return (
    <div className="max-w-6xl mx-auto mobile-container">
      <div className={`flex items-center ${isMobile ? 'flex-col space-y-4' : 'justify-between'} mb-6`}>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => onNavigate('dashboard')}
            className={`p-2 rounded-lg ${settings.theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors touch-target`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className={`${isMobile ? 'text-xl' : 'text-3xl'} font-bold`}>Yediemin İşlemleri</h2>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className={`flex ${isMobile ? 'flex-col space-y-2' : 'space-x-2'} mb-6 mobile-no-scroll`}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 ${isMobile ? 'px-3 py-3 justify-center' : 'px-4 py-2'} rounded-lg font-medium transition-colors touch-target ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : settings.theme === 'dark'
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className={isMobile ? 'text-sm' : ''}>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg ${isMobile ? 'p-4' : 'p-6'}`}>
        {activeTab === 'entry' && <VehicleEntry />}
        {activeTab === 'exit' && <VehicleExit />}
        {activeTab === 'list' && <VehicleList />}
      </div>
    </div>
  );
}