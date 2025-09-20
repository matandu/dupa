import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrencyWithHiding } from '../utils/dateHelpers';
import { ArrowLeft, Plus, List, Camera, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import TowTruckJobEntry from './TowTruckJobEntry';
import TowTruckJobList from './TowTruckJobList';
import MaintenanceAlerts from './MaintenanceAlerts';

interface TowTruckOperationsProps {
  onNavigate: (page: string) => void;
}

export default function TowTruckOperations({ onNavigate }: TowTruckOperationsProps) {
  const { settings, towTruckJobs } = useApp();
  const [activeTab, setActiveTab] = useState<'jobs' | 'list' | 'maintenance'>('jobs');

  // Calculate totals for each truck
  const truckStats = settings.towTrucks.map(truck => {
    const truckJobs = towTruckJobs.filter(job => job.truckPlate === truck.plate);
    const income = truckJobs.filter(job => job.type === 'income').reduce((sum, job) => sum + job.amount, 0);
    const expense = truckJobs.filter(job => job.type === 'expense').reduce((sum, job) => sum + job.amount, 0);
    return {
      ...truck,
      income,
      expense,
      net: income - expense,
      jobCount: truckJobs.length
    };
  });

  const tabs = [
    { id: 'jobs', label: 'İş Kaydı', icon: Plus },
    { id: 'list', label: 'İş Listeleme', icon: List },
    { id: 'maintenance', label: 'Periyodik Takip', icon: Camera }
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => onNavigate('dashboard')}
            className={`p-2 rounded-lg ${settings.theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-3xl font-bold">Oto Kurtarıcı İşlemleri</h2>
        </div>
      </div>

      {/* Truck Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {truckStats.map((truck) => (
          <div key={truck.id} className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{truck.plate} - {truck.name}</h3>
              <span className="text-sm text-gray-500">{truck.jobCount} iş</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center text-green-500 mb-1">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  <span className="text-sm">Gelir</span>
                </div>
                <div className="font-semibold text-green-600">
                  {formatCurrencyWithHiding(truck.income, settings.hideAmounts)}
                </div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center text-red-500 mb-1">
                  <TrendingDown className="w-4 h-4 mr-1" />
                  <span className="text-sm">Gider</span>
                </div>
                <div className="font-semibold text-red-600">
                  {formatCurrencyWithHiding(truck.expense, settings.hideAmounts)}
                </div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center text-blue-500 mb-1">
                  <DollarSign className="w-4 h-4 mr-1" />
                  <span className="text-sm">Net</span>
                </div>
                <div className={`font-semibold ${truck.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrencyWithHiding(truck.net, settings.hideAmounts)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-2 mb-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : settings.theme === 'dark'
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6`}>
        {activeTab === 'jobs' && <TowTruckJobEntry />}
        {activeTab === 'list' && <TowTruckJobList />}
        {activeTab === 'maintenance' && <MaintenanceAlerts />}
      </div>
    </div>
  );
}