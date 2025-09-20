import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatCurrencyWithHiding } from '../utils/dateHelpers';
import { Trash2, Filter, Edit, Eye, Search, ArrowUpDown } from 'lucide-react';
import ExpenseEditModal from './ExpenseEditModal';
import { Expense } from '../types';

export default function ExpenseList() {
  const { expenses, setExpenses, settings, addNotification } = useApp();
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [viewingExpense, setViewingExpense] = useState<Expense | null>(null);
  const [sortField, setSortField] = useState<string>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState({
    type: 'all',
    category: '',
    dateFrom: '',
    dateTo: '',
    description: ''
  });

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedExpenses = [...expenses].sort((a, b) => {
    let aValue: any = a[sortField as keyof Expense];
    let bValue: any = b[sortField as keyof Expense];
    
    if (sortField === 'date') {
      aValue = new Date(a.date);
      bValue = new Date(b.date);
    } else if (sortField === 'amount') {
      aValue = a.amount || 0;
      bValue = b.amount || 0;
    }
    
    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });
  // Get all unique categories from both settings and actual expenses
  const getAllCategories = () => {
    const settingsCategories = settings.expenseCategories.map(cat => cat.name);
    const expenseCategories = [...new Set(expenses.map(exp => exp.category).filter(Boolean))];
    return [...new Set([...settingsCategories, ...expenseCategories])].sort();
  };

  const filteredExpenses = sortedExpenses.filter(expense => {
    if (filters.type !== 'all' && expense.type !== filters.type) {
      return false;
    }
    if (filters.category && !expense.category?.toLowerCase().includes(filters.category.toLowerCase())) {
      return false;
    }
    if (filters.dateFrom && expense.date < filters.dateFrom) {
      return false;
    }
    if (filters.dateTo && expense.date > filters.dateTo) {
      return false;
    }
    if (filters.description && !expense.description.toLowerCase().includes(filters.description.toLowerCase())) {
      return false;
    }
    return true;
  });

  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  const handleDelete = (id: string) => {
    if (window.confirm('Bu gider kaydını silmek istediğinize emin misiniz?')) {
      setExpenses(expenses.filter(expense => expense.id !== id));
      addNotification({ type: 'success', message: 'Gider kaydı silindi' });
    }
  };

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
  };

  const handleSaveEdit = (updatedExpense: Expense) => {
    setExpenses(expenses.map(expense => 
      expense.id === updatedExpense.id ? updatedExpense : expense
    ));
    setEditingExpense(null);
    addNotification({ type: 'success', message: 'Gider kaydı güncellendi' });
  };

  const handleView = (expense: Expense) => {
    setViewingExpense(expense);
  };

  const inputClass = `p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
    settings.theme === 'dark' 
      ? 'bg-gray-700 border-gray-600 text-white' 
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  const allCategories = getAllCategories();

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className={`${settings.theme === 'dark' ? 'bg-red-900' : 'bg-red-50'} rounded-lg p-4`}>
        <div className="text-center">
          <p className="text-sm text-red-600 dark:text-red-400">Filtrelenmiş Toplam Gider</p>
          <p className="text-2xl font-bold text-red-700 dark:text-red-300">
            {formatCurrencyWithHiding(totalAmount, settings.hideAmounts)}
          </p>
          <p className="text-sm text-red-600 dark:text-red-400">
            {filteredExpenses.length} kayıt
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'} rounded-lg p-4`}>
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="w-4 h-4" />
          <h3 className="font-semibold">Filtreler</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className={inputClass}
          >
            <option value="all">Tüm Tipler</option>
            <option value="parking">Otopark Gideri</option>
            <option value="truck">Çekici Gideri</option>
          </select>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Gider şekli ara... (örn: fat)"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className={`${inputClass} pl-10`}
            />
          </div>
          
          <input
            type="text"
            placeholder="Açıklama ara..."
            value={filters.description}
            onChange={(e) => setFilters({ ...filters, description: e.target.value })}
            className={inputClass}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <input
            type="date"
            placeholder="Başlangıç tarihi"
            value={filters.dateFrom}
            onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
            className={inputClass}
          />
          
          <input
            type="date"
            placeholder="Bitiş tarihi"
            value={filters.dateTo}
            onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
            className={inputClass}
          />
        </div>

        {/* Quick Category Filters */}
        {allCategories.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-medium mb-2">Hızlı Kategori Filtreleri:</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilters({ ...filters, category: '' })}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  filters.category === ''
                    ? 'bg-blue-600 text-white'
                    : settings.theme === 'dark'
                    ? 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Tümü
              </button>
              {allCategories.slice(0, 8).map((category) => (
                <button
                  key={category}
                  onClick={() => setFilters({ ...filters, category })}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    filters.category === category
                      ? 'bg-blue-600 text-white'
                      : settings.theme === 'dark'
                      ? 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {category}
                </button>
              ))}
              {allCategories.length > 8 && (
                <span className="px-3 py-1 text-xs text-gray-500">
                  +{allCategories.length - 8} daha...
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className={`w-full ${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow`}>
          <thead className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                <button
                  onClick={() => handleSort('type')}
                  className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                >
                  <span>Tip</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                <button
                  onClick={() => handleSort('category')}
                  className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                >
                  <span>Gider Şekli</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Plaka</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                <button
                  onClick={() => handleSort('date')}
                  className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                >
                  <span>Tarih</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Açıklama</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                <button
                  onClick={() => handleSort('amount')}
                  className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                >
                  <span>Tutar</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredExpenses.map((expense) => (
              <tr key={expense.id} className={`${settings.theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}`}>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    expense.type === 'parking' 
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      : 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                  }`}>
                    {expense.type === 'parking' ? 'Otopark' : 'Çekici'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm font-medium">{expense.category || '-'}</span>
                </td>
                <td className="px-4 py-3 font-medium">
                  {expense.vehiclePlate || '-'}
                </td>
                <td className="px-4 py-3">{expense.date}</td>
                <td className="px-4 py-3 max-w-xs truncate">{expense.description}</td>
                <td className="px-4 py-3 font-medium text-red-600">
                  {formatCurrencyWithHiding(expense.amount, settings.hideAmounts)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleView(expense)}
                      className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                      title="Detayları Görüntüle"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(expense)}
                      className="text-green-600 hover:text-green-800 p-1 rounded transition-colors"
                      title="Düzenle"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                      title="Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredExpenses.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          {filters.category || filters.description || filters.dateFrom || filters.dateTo || filters.type !== 'all'
            ? 'Filtrelere uygun gider kaydı bulunamadı'
            : 'Gider kaydı bulunamadı'
          }
        </div>
      )}

      {/* Edit Modal */}
      {editingExpense && (
        <ExpenseEditModal
          expense={editingExpense}
          onClose={() => setEditingExpense(null)}
          onSave={handleSaveEdit}
        />
      )}

      {/* View Modal */}
      {viewingExpense && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold">Gider Detayları</h2>
              <button
                onClick={() => setViewingExpense(null)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <Eye className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-lg font-medium mb-4">Gider Bilgileri</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Gider Tipi</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      viewingExpense.type === 'parking' 
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        : 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                    }`}>
                      {viewingExpense.type === 'parking' ? 'Otopark' : 'Çekici'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Gider Şekli</p>
                    <p className="font-medium">{viewingExpense.category || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Tarih</p>
                    <p className="font-medium">{viewingExpense.date}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Tutar</p>
                    <p className="font-medium text-red-600">{formatCurrencyWithHiding(viewingExpense.amount, settings.hideAmounts)}</p>
                  </div>
                  {viewingExpense.vehiclePlate && (
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Araç Plakası</p>
                      <p className="font-medium">{viewingExpense.vehiclePlate}</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-4">Açıklama</h3>
                <p className="text-gray-700 dark:text-gray-300">{viewingExpense.description}</p>
              </div>
            </div>

            <div className="flex justify-end p-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setViewingExpense(null)}
                className="px-6 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}