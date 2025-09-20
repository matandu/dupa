import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrencyWithHiding } from '../utils/dateHelpers';
import { ArrowLeft, Plus, List, DollarSign, TrendingDown } from 'lucide-react';
import ExpenseEntry from './ExpenseEntry';
import ExpenseList from './ExpenseList';

interface ExpenseManagementProps {
  onNavigate: (page: string) => void;
}

export default function ExpenseManagement({ onNavigate }: ExpenseManagementProps) {
  const { settings, expenses } = useApp();
  const [activeTab, setActiveTab] = useState<'entry' | 'list'>('entry');

  // Calculate totals
  const parkingExpenses = expenses.filter(exp => exp.type === 'parking').reduce((sum, exp) => sum + exp.amount, 0);
  const truckExpenses = expenses.filter(exp => exp.type === 'truck').reduce((sum, exp) => sum + exp.amount, 0);
  const totalExpenses = parkingExpenses + truckExpenses;

  const tabs = [
    { id: 'entry', label: 'Gider Ekle', icon: Plus },
    { id: 'list', label: 'Gider Listesi', icon: List }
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
          <h2 className="text-3xl font-bold">Gider Yönetimi</h2>
        </div>
      </div>

      {/* Expense Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className={`${settings.theme === 'dark' ? 'bg-red-900' : 'bg-red-50'} rounded-lg p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 dark:text-red-400">Otopark Giderleri</p>
              <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                {formatCurrencyWithHiding(parkingExpenses, settings.hideAmounts)}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-red-600" />
          </div>
        </div>

        <div className={`${settings.theme === 'dark' ? 'bg-orange-900' : 'bg-orange-50'} rounded-lg p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-orange-600 dark:text-orange-400">Çekici Giderleri</p>
              <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                {formatCurrencyWithHiding(truckExpenses, settings.hideAmounts)}
              </p>
            </div>
            <TrendingDown className="w-8 h-8 text-orange-600" />
          </div>
        </div>

        <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'} rounded-lg p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Toplam Gider</p>
              <p className="text-2xl font-bold text-gray-700 dark:text-gray-300">
                {formatCurrencyWithHiding(totalExpenses, settings.hideAmounts)}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-gray-600" />
          </div>
        </div>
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
        {activeTab === 'entry' && <ExpenseEntry />}
        {activeTab === 'list' && <ExpenseList />}
      </div>
    </div>
  );
}