import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ArrowLeft, BarChart3, TrendingUp, TrendingDown, DollarSign, Calendar, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Line, Doughnut, Pie } from 'react-chartjs-2';
import { formatCurrency, formatCurrencyWithHiding } from '../utils/dateHelpers';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface ReportsProps {
  onNavigate: (page: string) => void;
}

export default function Reports({ onNavigate }: ReportsProps) {
  const { settings, vehicleEntries, towTruckJobs, expenses } = useApp();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'overview' | 'monthly'>('overview');

  const monthNames = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ];

  // Calculate monthly data
  const getMonthlyData = () => {
    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    
    return months.map(month => {
      const monthStr = month.toString().padStart(2, '0');
      
      // Vehicle income
      const vehicleIncome = vehicleEntries
        .filter(entry => 
          entry.exitDate?.startsWith(`${selectedYear}-${monthStr}`) && entry.fee
        )
        .reduce((sum, entry) => sum + (entry.fee || 0), 0);
      
      // Tow truck income/expenses
      const truckIncome = towTruckJobs
        .filter(job => 
          job.date.startsWith(`${selectedYear}-${monthStr}`) && 
          job.type === 'income' && 
          job.paymentMethod !== 'credit'
        )
        .reduce((sum, job) => sum + job.amount, 0);
      
      // Veresiye ödemeler ayrı hesaplanır
      const truckCredit = towTruckJobs
        .filter(job => 
          job.date.startsWith(`${selectedYear}-${monthStr}`) && 
          job.type === 'income' && 
          job.paymentMethod === 'credit'
        )
        .reduce((sum, job) => sum + job.amount, 0);
      
      const truckExpenses = towTruckJobs
        .filter(job => 
          job.date.startsWith(`${selectedYear}-${monthStr}`) && job.type === 'expense'
        )
        .reduce((sum, job) => sum + job.amount, 0);
      
      // General expenses
      const generalExpenses = expenses
        .filter(expense => expense.date.startsWith(`${selectedYear}-${monthStr}`))
        .reduce((sum, expense) => sum + expense.amount, 0);
      
      const totalIncome = vehicleIncome + truckIncome;
      const totalExpenses = truckExpenses + generalExpenses;
      
      return {
        month,
        vehicleIncome,
        truckIncome,
        totalIncome,
        truckCredit,
        truckExpenses,
        generalExpenses,
        totalExpenses,
        net: totalIncome - totalExpenses
      };
    });
  };

  // Get detailed monthly data
  const getDetailedMonthlyData = (month: number) => {
    const monthStr = month.toString().padStart(2, '0');
    
    // Vehicle entries for the month (sadece giriş tarihine göre)
    const monthlyVehicleEntries = vehicleEntries.filter(entry => 
      entry.date.startsWith(`${selectedYear}-${monthStr}`)
    );
    
    // Tow truck jobs for the month
    const monthlyTowTruckJobs = towTruckJobs.filter(job => 
      job.date.startsWith(`${selectedYear}-${monthStr}`)
    );
    
    // Expenses for the month
    const monthlyExpenses = expenses.filter(expense => 
      expense.date.startsWith(`${selectedYear}-${monthStr}`)
    );
    
    // Group expenses by category
    const expensesByCategory = monthlyExpenses.reduce((acc, expense) => {
      const category = expense.category || 'Diğer';
      if (!acc[category]) {
        acc[category] = { amount: 0, count: 0, items: [] };
      }
      acc[category].amount += expense.amount;
      acc[category].count += 1;
      acc[category].items.push(expense);
      return acc;
    }, {} as Record<string, { amount: number; count: number; items: any[] }>);
    
    // Group truck expenses by truck
    const truckExpensesByTruck = monthlyTowTruckJobs
      .filter(job => job.type === 'expense')
      .reduce((acc, job) => {
        if (!acc[job.truckPlate]) {
          acc[job.truckPlate] = { amount: 0, count: 0, items: [] };
        }
        acc[job.truckPlate].amount += job.amount;
        acc[job.truckPlate].count += 1;
        acc[job.truckPlate].items.push(job);
        return acc;
      }, {} as Record<string, { amount: number; count: number; items: any[] }>);
    
    // Income breakdown
    const incomeBreakdown = {
      vehicleIncome: monthlyVehicleEntries.reduce((sum, entry) => sum + (entry.fee || 0), 0),
      truckIncome: monthlyTowTruckJobs
        .filter(job => job.type === 'income' && job.paymentMethod !== 'credit')
        .reduce((sum, job) => sum + job.amount, 0),
      creditIncome: monthlyTowTruckJobs
        .filter(job => job.type === 'income' && job.paymentMethod === 'credit')
        .reduce((sum, job) => sum + job.amount, 0)
    };
    
    return {
      vehicleEntries: monthlyVehicleEntries,
      towTruckJobs: monthlyTowTruckJobs,
      expenses: monthlyExpenses,
      expensesByCategory,
      truckExpensesByTruck,
      incomeBreakdown
    };
  };

  const monthlyData = getMonthlyData();
  const detailedData = selectedMonth ? getDetailedMonthlyData(selectedMonth) : null;

  // Chart configurations
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: settings.theme === 'dark' ? '#ffffff' : '#000000'
        }
      },
      title: {
        display: true,
        color: settings.theme === 'dark' ? '#ffffff' : '#000000'
      },
    },
    scales: {
      x: {
        ticks: {
          color: settings.theme === 'dark' ? '#ffffff' : '#000000'
        },
        grid: {
          color: settings.theme === 'dark' ? '#374151' : '#e5e7eb'
        }
      },
      y: {
        ticks: {
          color: settings.theme === 'dark' ? '#ffffff' : '#000000'
        },
        grid: {
          color: settings.theme === 'dark' ? '#374151' : '#e5e7eb'
        }
      }
    }
  };

  const incomeExpenseData = {
    labels: monthNames,
    datasets: [
      {
        label: 'Gelir',
        data: monthlyData.map(d => d.totalIncome),
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 1,
      },
      {
        label: 'Gider',
        data: monthlyData.map(d => d.totalExpenses),
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
        borderColor: 'rgba(239, 68, 68, 1)',
        borderWidth: 1,
      },
    ],
  };

  const netIncomeData = {
    labels: monthNames,
    datasets: [
      {
        label: 'Net Gelir',
        data: monthlyData.map(d => d.net),
        borderColor: 'rgba(59, 130, 246, 1)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
    ],
  };

  // Calculate totals
  const yearlyTotals = monthlyData.reduce((acc, month) => ({
    income: acc.income + month.totalIncome,
    expenses: acc.expenses + month.totalExpenses,
    net: acc.net + month.net
  }), { income: 0, expenses: 0, net: 0 });

  // Monthly expense breakdown chart
  const getMonthlyExpenseChart = () => {
    if (!detailedData) return null;

    const categories = Object.keys(detailedData.expensesByCategory);
    const amounts = categories.map(cat => detailedData.expensesByCategory[cat].amount);
    
    const colors = [
      '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4',
      '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'
    ];

    return {
      labels: categories,
      datasets: [{
        data: amounts,
        backgroundColor: colors.slice(0, categories.length),
        borderColor: colors.slice(0, categories.length),
        borderWidth: 1
      }]
    };
  };

  // Unit performance chart for monthly view
  const getUnitPerformanceChart = () => {
    if (!detailedData) return null;

    // Group vehicle entries by unit (sadece giriş tarihine göre)
    const unitStats = detailedData.vehicleEntries.reduce((acc, entry) => {
      if (!acc[entry.unit]) {
        acc[entry.unit] = 0;
      }
      acc[entry.unit] += 1;
      return acc;
    }, {} as Record<string, number>);

    const units = Object.keys(unitStats);
    const counts = Object.values(unitStats);
    
    const colors = [
      '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
      '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'
    ];

    return {
      labels: units,
      datasets: [{
        label: 'Araç Giriş Sayısı',
        data: counts,
        backgroundColor: colors.slice(0, units.length),
        borderColor: colors.slice(0, units.length),
        borderWidth: 1
      }]
    };
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    if (selectedMonth === null) return;
    
    if (direction === 'prev') {
      if (selectedMonth === 1) {
        setSelectedYear(prev => prev - 1);
        setSelectedMonth(12);
      } else {
        setSelectedMonth(prev => prev! - 1);
      }
    } else {
      if (selectedMonth === 12) {
        setSelectedYear(prev => prev + 1);
        setSelectedMonth(1);
      } else {
        setSelectedMonth(prev => prev! + 1);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => onNavigate('dashboard')}
            className={`p-2 rounded-lg ${settings.theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-3xl font-bold">Raporlar ve Analizler</h2>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* View Mode Toggle */}
          <div className="flex space-x-2">
            <button
              onClick={() => { setViewMode('overview'); setSelectedMonth(null); }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                viewMode === 'overview'
                  ? 'bg-blue-600 text-white'
                  : settings.theme === 'dark'
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Genel Bakış
            </button>
            <button
              onClick={() => setViewMode('monthly')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                viewMode === 'monthly'
                  ? 'bg-blue-600 text-white'
                  : settings.theme === 'dark'
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Aylık Detay
            </button>
          </div>

          {/* Year Selector */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className={`p-2 border rounded-lg ${
              settings.theme === 'dark' 
                ? 'bg-gray-700 border-gray-600 text-white' 
                : 'bg-white border-gray-300 text-gray-900'
            }`}
          >
            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {viewMode === 'overview' ? (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className={`${settings.theme === 'dark' ? 'bg-green-900' : 'bg-green-50'} rounded-lg p-6`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 dark:text-green-400">Yıllık Gelir</p>
                  <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                    {formatCurrency(yearlyTotals.income)}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </div>

            <div className={`${settings.theme === 'dark' ? 'bg-red-900' : 'bg-red-50'} rounded-lg p-6`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-600 dark:text-red-400">Yıllık Gider</p>
                  <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                    {formatCurrency(yearlyTotals.expenses)}
                  </p>
                </div>
                <TrendingDown className="w-8 h-8 text-red-600" />
              </div>
            </div>

            <div className={`${settings.theme === 'dark' ? 'bg-blue-900' : 'bg-blue-50'} rounded-lg p-6`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 dark:text-blue-400">Net Kar</p>
                  <p className={`text-2xl font-bold ${yearlyTotals.net >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                    {formatCurrency(yearlyTotals.net)}
                  </p>
                </div>
                <DollarSign className={`w-8 h-8 ${yearlyTotals.net >= 0 ? 'text-green-600' : 'text-red-600'}`} />
              </div>
            </div>

            <div className={`${settings.theme === 'dark' ? 'bg-purple-900' : 'bg-purple-50'} rounded-lg p-6`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 dark:text-purple-400">Toplam Araç Girişi</p>
                  <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                    {vehicleEntries.length}
                  </p>
                </div>
                <BarChart3 className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>

          {/* Monthly Overview Grid */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4">Aylık Performans ({selectedYear})</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {monthlyData.map((data, index) => (
                <div
                  key={index}
                  onClick={() => { setSelectedMonth(index + 1); setViewMode('monthly'); }}
                  className={`${settings.theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-50'} rounded-lg shadow-lg p-4 cursor-pointer transition-all duration-200 transform hover:scale-105`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold">{monthNames[index]}</h4>
                    <Eye className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-green-600">Gelir:</span>
                      <span className="font-medium">{formatCurrency(data.totalIncome)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-red-600">Gider:</span>
                      <span className="font-medium">{formatCurrency(data.totalExpenses)}</span>
                    </div>
                    <div className="flex justify-between text-sm border-t pt-2">
                      <span className={data.net >= 0 ? 'text-green-600' : 'text-red-600'}>Net:</span>
                      <span className={`font-bold ${data.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(data.net)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className="text-lg font-semibold mb-4">Aylık Gelir/Gider Karşılaştırması</h3>
              <Bar data={incomeExpenseData} options={{
                ...chartOptions,
                plugins: {
                  ...chartOptions.plugins,
                  title: {
                    ...chartOptions.plugins.title,
                    text: `${selectedYear} Yılı Gelir/Gider`
                  }
                }
              }} />
            </div>

            <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6`}>
              <h3 className="text-lg font-semibold mb-4">Net Gelir Trendi</h3>
              <Line data={netIncomeData} options={{
                ...chartOptions,
                plugins: {
                  ...chartOptions.plugins,
                  title: {
                    ...chartOptions.plugins.title,
                    text: `${selectedYear} Yılı Net Gelir Trendi`
                  }
                }
              }} />
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Monthly Detail View */}
          {selectedMonth && (
            <>
              {/* Month Navigation */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => navigateMonth('prev')}
                    className={`p-2 rounded-lg ${settings.theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <h3 className="text-2xl font-bold">
                    {monthNames[selectedMonth - 1]} {selectedYear} Detaylı Analiz
                  </h3>
                  <button
                    onClick={() => navigateMonth('next')}
                    className={`p-2 rounded-lg ${settings.theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {detailedData && (
                <>
                  {/* Monthly Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className={`${settings.theme === 'dark' ? 'bg-green-900' : 'bg-green-50'} rounded-lg p-6`}>
                      <h4 className="text-lg font-semibold text-green-700 dark:text-green-300 mb-4">Gelir Detayı</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-green-600 dark:text-green-400">Otopark:</span>
                          <span className="font-medium">{formatCurrency(detailedData.incomeBreakdown.vehicleIncome)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-green-600 dark:text-green-400">Çekici (Nakit):</span>
                          <span className="font-medium">{formatCurrency(detailedData.incomeBreakdown.truckIncome)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-yellow-600 dark:text-yellow-400">Veresiye:</span>
                          <span className="font-medium">{formatCurrency(detailedData.incomeBreakdown.creditIncome)}</span>
                        </div>
                        <div className="border-t pt-2 flex justify-between">
                          <span className="font-bold text-green-700 dark:text-green-300">Toplam:</span>
                          <span className="font-bold text-green-700 dark:text-green-300">
                            {formatCurrency(detailedData.incomeBreakdown.vehicleIncome + detailedData.incomeBreakdown.truckIncome)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className={`${settings.theme === 'dark' ? 'bg-red-900' : 'bg-red-50'} rounded-lg p-6`}>
                      <h4 className="text-lg font-semibold text-red-700 dark:text-red-300 mb-4">Gider Özeti</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-red-600 dark:text-red-400">Çekici Giderleri:</span>
                          <span className="font-medium">
                            {formatCurrency(detailedData.towTruckJobs.filter(j => j.type === 'expense').reduce((sum, j) => sum + j.amount, 0))}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-red-600 dark:text-red-400">Genel Giderler:</span>
                          <span className="font-medium">
                            {formatCurrency(detailedData.expenses.reduce((sum, e) => sum + e.amount, 0))}
                          </span>
                        </div>
                        <div className="border-t pt-2 flex justify-between">
                          <span className="font-bold text-red-700 dark:text-red-300">Toplam:</span>
                          <span className="font-bold text-red-700 dark:text-red-300">
                            {formatCurrency(
                              detailedData.towTruckJobs.filter(j => j.type === 'expense').reduce((sum, j) => sum + j.amount, 0) +
                              detailedData.expenses.reduce((sum, e) => sum + e.amount, 0)
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className={`${settings.theme === 'dark' ? 'bg-blue-900' : 'bg-blue-50'} rounded-lg p-6`}>
                      <h4 className="text-lg font-semibold text-blue-700 dark:text-blue-300 mb-4">İstatistikler</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-blue-600 dark:text-blue-400">Araç Çıkışı:</span>
                          <span className="font-medium">{detailedData.vehicleEntries.length}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-600 dark:text-blue-400">Çekici İşi:</span>
                          <span className="font-medium">{detailedData.towTruckJobs.length}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-600 dark:text-blue-400">Gider Kaydı:</span>
                          <span className="font-medium">{detailedData.expenses.length}</span>
                        </div>
                        <div className="border-t pt-2 flex justify-between">
                          <span className="font-bold text-blue-700 dark:text-blue-300">Ortalama Araç Ücreti:</span>
                          <span className="font-bold text-blue-700 dark:text-blue-300">
                            {detailedData.vehicleEntries.length > 0 
                              ? formatCurrency(detailedData.incomeBreakdown.vehicleIncome / detailedData.vehicleEntries.length)
                              : '₺0,00'
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Charts Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    {/* Expense Categories Chart */}
                    {Object.keys(detailedData.expensesByCategory).length > 0 && (
                      <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                        <h3 className="text-lg font-semibold mb-4">Gider Kategorileri Dağılımı</h3>
                        <Pie data={getMonthlyExpenseChart()!} options={{
                          ...chartOptions,
                          plugins: {
                            ...chartOptions.plugins,
                            title: {
                              ...chartOptions.plugins.title,
                              text: 'Kategori Bazında Giderler'
                            }
                          }
                        }} />
                      </div>
                    )}

                    {/* Truck Performance */}
                    {Object.keys(detailedData.truckExpensesByTruck).length > 0 && (
                      <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                        <h3 className="text-lg font-semibold mb-4">Çekici Bazında Giderler</h3>
                        <Bar data={{
                          labels: Object.keys(detailedData.truckExpensesByTruck),
                          datasets: [{
                            label: 'Gider Tutarı (₺)',
                            data: Object.values(detailedData.truckExpensesByTruck).map(truck => truck.amount),
                            backgroundColor: 'rgba(239, 68, 68, 0.8)',
                            borderColor: 'rgba(239, 68, 68, 1)',
                            borderWidth: 1
                          }]
                        }} options={chartOptions} />
                      </div>
                    )}

                    {/* Unit Performance Chart */}
                    {detailedData.vehicleEntries.length > 0 && (
                      <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                        <h3 className="text-lg font-semibold mb-4">Birim Bazında Araç Girişleri</h3>
                        <Doughnut data={getUnitPerformanceChart()!} options={{
                          ...chartOptions,
                          plugins: {
                            ...chartOptions.plugins,
                            title: {
                              ...chartOptions.plugins.title,
                              text: 'Hangi Birim Kaç Araç Girişi Yaptırdı'
                            }
                          }
                        }} />
                      </div>
                    )}
                  </div>

                  {/* Detailed Tables */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Expense Categories Detail */}
                    <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                      <h3 className="text-lg font-semibold mb-4">Gider Kategorileri Detayı</h3>
                      <div className="space-y-4">
                        {Object.entries(detailedData.expensesByCategory).map(([category, data]) => (
                          <div key={category} className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4`}>
                            <div className="flex justify-between items-center mb-2">
                              <h4 className="font-medium">{category}</h4>
                              <span className="text-red-600 font-bold">{formatCurrencyWithHiding(data.amount, settings.hideAmounts)}</span>
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              {data.count} adet işlem
                            </div>
                            <div className="mt-2 space-y-1">
                              {data.items.slice(0, 3).map((item, index) => (
                                <div key={index} className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                  • {item.description} - {formatCurrencyWithHiding(item.amount, settings.hideAmounts)}
                                </div>
                              ))}
                              {data.items.length > 3 && (
                                <div className="text-xs text-blue-600 dark:text-blue-400">
                                  +{data.items.length - 3} daha...
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Vehicle Entries Detail */}
                    <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6`}>
                      <h3 className="text-lg font-semibold mb-4">Araç Girişleri ({detailedData.vehicleEntries.length} adet)</h3>
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {detailedData.vehicleEntries.map((entry, index) => (
                          <div key={index} className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded p-3`}>
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-medium">{entry.plate}</div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                  {entry.date} - {entry.unit}
                                </div>
                              </div>
                              <div className="text-green-600 font-bold">
                                Giriş: {entry.time}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}