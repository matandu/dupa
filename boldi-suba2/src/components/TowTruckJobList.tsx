import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatCurrencyWithHiding } from '../utils/dateHelpers';
import { Trash2, Filter, Eye, TrendingUp, TrendingDown, Edit, ArrowUpDown } from 'lucide-react';
import TowTruckJobEditModal from './TowTruckJobEditModal';
import { TowTruckJob } from '../types';

export default function TowTruckJobList() {
  const { towTruckJobs, setTowTruckJobs, settings } = useApp();
  const [editingJob, setEditingJob] = useState<TowTruckJob | null>(null);
  const [viewingJob, setViewingJob] = useState<TowTruckJob | null>(null);
  const [sortField, setSortField] = useState<string>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState({
    truckPlate: 'all',
    dateFrom: '',
    dateTo: '',
    type: 'all',
    paymentMethod: 'all'
  });
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedJobs = [...towTruckJobs].sort((a, b) => {
    let aValue: any = a[sortField as keyof TowTruckJob];
    let bValue: any = b[sortField as keyof TowTruckJob];
    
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
  const filteredJobs = sortedJobs.filter(job => {
    if (filters.truckPlate !== 'all' && job.truckPlate !== filters.truckPlate) {
      return false;
    }
    if (filters.dateFrom && job.date < filters.dateFrom) {
      return false;
    }
    if (filters.dateTo && job.date > filters.dateTo) {
      return false;
    }
    if (filters.type !== 'all' && job.type !== filters.type) {
      return false;
    }
    if (filters.paymentMethod !== 'all' && job.paymentMethod !== filters.paymentMethod) {
      return false;
    }
    return true;
  });

  // Veresiye ödemeler gerçek gelir sayılmaz
  const totalIncome = filteredJobs
    .filter(job => job.type === 'income' && job.paymentMethod !== 'credit')
    .reduce((sum, job) => sum + job.amount, 0);
  
  const totalCredit = filteredJobs
    .filter(job => job.type === 'income' && job.paymentMethod === 'credit')
    .reduce((sum, job) => sum + job.amount, 0);
    
  const totalExpense = filteredJobs.filter(job => job.type === 'expense').reduce((sum, job) => sum + job.amount, 0);
  const netTotal = totalIncome - totalExpense;

  const handleDelete = (id: string) => {
    if (window.confirm('Bu iş kaydını silmek istediğinize emin misiniz?')) {
      setTowTruckJobs(towTruckJobs.filter(job => job.id !== id));
    }
  };

  const handleEdit = (job: TowTruckJob) => {
    setEditingJob(job);
  };

  const handleSaveEdit = (updatedJob: TowTruckJob) => {
    setTowTruckJobs(towTruckJobs.map(job => 
      job.id === updatedJob.id ? updatedJob : job
    ));
    setEditingJob(null);
  };

  const handleView = (job: TowTruckJob) => {
    setViewingJob(job);
  };

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'cash': return 'Nakit';
      case 'bank': return 'Hesap';
      case 'credit': return 'Veresiye';
      default: return method;
    }
  };

  const inputClass = `p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
    settings.theme === 'dark' 
      ? 'bg-gray-700 border-gray-600 text-white' 
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`${settings.theme === 'dark' ? 'bg-green-900' : 'bg-green-50'} rounded-lg p-4`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 dark:text-green-400">Alınan Gelir</p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                {formatCurrencyWithHiding(totalIncome, settings.hideAmounts)}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className={`${settings.theme === 'dark' ? 'bg-yellow-900' : 'bg-yellow-50'} rounded-lg p-4`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600 dark:text-yellow-400">Veresiye</p>
              <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">
                {formatCurrencyWithHiding(totalCredit, settings.hideAmounts)}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-yellow-600" />
          </div>
        </div>

        <div className={`${settings.theme === 'dark' ? 'bg-red-900' : 'bg-red-50'} rounded-lg p-4`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 dark:text-red-400">Toplam Gider</p>
              <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                {formatCurrencyWithHiding(totalExpense, settings.hideAmounts)}
              </p>
            </div>
            <TrendingDown className="w-8 h-8 text-red-600" />
          </div>
        </div>
      </div>

      <div className={`${settings.theme === 'dark' ? 'bg-blue-900' : 'bg-blue-50'} rounded-lg p-4`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-blue-600 dark:text-blue-400">Net Toplam (Veresiye Hariç)</p>
            <p className={`text-2xl font-bold ${netTotal >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
              {formatCurrencyWithHiding(netTotal, settings.hideAmounts)}
            </p>
          </div>
          <TrendingUp className={`w-8 h-8 ${netTotal >= 0 ? 'text-green-600' : 'text-red-600'}`} />
        </div>
      </div>

      {/* Filters */}
      <div className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'} rounded-lg p-4`}>
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="w-4 h-4" />
          <h3 className="font-semibold">Filtreler</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <select
            value={filters.truckPlate}
            onChange={(e) => setFilters({ ...filters, truckPlate: e.target.value })}
            className={inputClass}
          >
            <option value="all">Tüm Çekiciler</option>
            {settings.towTrucks.map(truck => (
              <option key={truck.id} value={truck.plate}>{truck.plate} - {truck.name}</option>
            ))}
          </select>
          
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
          
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className={inputClass}
          >
            <option value="all">Tüm Tipler</option>
            <option value="income">Gelir</option>
            <option value="expense">Gider</option>
          </select>
          
          <select
            value={filters.paymentMethod}
            onChange={(e) => setFilters({ ...filters, paymentMethod: e.target.value })}
            className={inputClass}
          >
            <option value="all">Tüm Ödeme Şekilleri</option>
            <option value="cash">Nakit</option>
            <option value="bank">Hesap</option>
            <option value="credit">Veresiye</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className={`w-full ${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow`}>
          <thead className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                <button
                  onClick={() => handleSort('truckPlate')}
                  className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                >
                  <span>Çekici</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Araç/Telefon</th>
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
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Konum</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                <button
                  onClick={() => handleSort('type')}
                  className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                >
                  <span>Tip</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Ödeme</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                <button
                  onClick={() => handleSort('amount')}
                  className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                >
                  <span>Tutar</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Fotoğraf</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredJobs.map((job) => (
              <tr key={job.id} className={`${settings.theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}`}>
                <td className="px-4 py-3 font-medium">{job.truckPlate}</td>
                <td className="px-4 py-3">
                  <div className="text-sm">
                    <div className="font-medium">{job.vehiclePlate || '-'}</div>
                    {job.phoneNumber && (
                      <div className="text-gray-500 dark:text-gray-400">{job.phoneNumber}</div>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">{job.date}</td>
                <td className="px-4 py-3 max-w-xs truncate">{job.description}</td>
                <td className="px-4 py-3 max-w-xs">
                  {job.pickupLocation && job.dropoffLocation ? (
                    <div className="text-sm">
                      <div className="truncate">📍 {job.pickupLocation}</div>
                      <div className="truncate">🏁 {job.dropoffLocation}</div>
                    </div>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    job.type === 'income' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {job.type === 'income' ? 'Gelir' : 'Gider'}
                  </span>
                </td>
                <td className={`px-4 py-3 font-medium ${
                  job.type === 'income' 
                    ? job.paymentMethod === 'credit' 
                      ? 'text-yellow-600' 
                      : 'text-green-600' 
                    : 'text-red-600'
                }`}>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    job.paymentMethod === 'cash' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : job.paymentMethod === 'bank'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                  }`}>
                    {getPaymentMethodLabel(job.paymentMethod || 'cash')}
                  </span>
                </td>
                <td className={`px-4 py-3 font-medium ${
                  job.type === 'income' 
                    ? job.paymentMethod === 'credit' 
                      ? 'text-yellow-600' 
                      : 'text-green-600' 
                    : 'text-red-600'
                }`}>
                  {formatCurrencyWithHiding(job.amount, settings.hideAmounts)}
                </td>
                <td className="px-4 py-3">
                  {job.photo ? (
                    <button
                      onClick={() => setSelectedPhoto(job.photo)}
                      className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                      title="Fotoğrafı Görüntüle"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleView(job)}
                      className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                      title="Detayları Görüntüle"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(job)}
                      className="text-green-600 hover:text-green-800 p-1 rounded transition-colors"
                      title="Düzenle"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(job.id)}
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

      {filteredJobs.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          İş kaydı bulunamadı
        </div>
      )}

      {/* Edit Modal */}
      {editingJob && (
        <TowTruckJobEditModal
          job={editingJob}
          onClose={() => setEditingJob(null)}
          onSave={handleSaveEdit}
        />
      )}

      {/* View Modal */}
      {viewingJob && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold">İş Detayları</h2>
              <button
                onClick={() => setViewingJob(null)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <Eye className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-lg font-medium mb-4">Temel Bilgiler</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Çekici</p>
                    <p className="font-medium">{viewingJob.truckPlate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Çekilen Araç</p>
                    <p className="font-medium">{viewingJob.vehiclePlate || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Tarih</p>
                    <p className="font-medium">{viewingJob.date}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">İş Tipi</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      viewingJob.type === 'income' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {viewingJob.type === 'income' ? 'Gelir' : 'Gider'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Ödeme Şekli</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      viewingJob.paymentMethod === 'cash' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : viewingJob.paymentMethod === 'bank'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                    }`}>
                      {getPaymentMethodLabel(viewingJob.paymentMethod || 'cash')}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Tutar</p>
                    <p className={`font-medium ${
                      viewingJob.type === 'income' 
                        ? viewingJob.paymentMethod === 'credit' 
                          ? 'text-yellow-600' 
                          : 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {formatCurrencyWithHiding(viewingJob.amount, settings.hideAmounts)}
                    </p>
                  </div>
                </div>
              </div>

              {(viewingJob.pickupLocation || viewingJob.dropoffLocation) && (
                <div>
                  <h3 className="text-lg font-medium mb-4">Konum Bilgileri</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {viewingJob.pickupLocation && (
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Alındığı Konum</p>
                        <p className="font-medium">📍 {viewingJob.pickupLocation}</p>
                      </div>
                    )}
                    {viewingJob.dropoffLocation && (
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Götürüldüğü Konum</p>
                        <p className="font-medium">🏁 {viewingJob.dropoffLocation}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-lg font-medium mb-4">Açıklama</h3>
                <p className="text-gray-700 dark:text-gray-300">{viewingJob.description}</p>
              </div>

              {viewingJob.photo && (
                <div>
                  <h3 className="text-lg font-medium mb-4">Fotoğraf</h3>
                  <img
                    src={viewingJob.photo}
                    alt="İş fotoğrafı"
                    className="max-w-full h-64 object-cover rounded-lg border"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end p-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setViewingJob(null)}
                className="px-6 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Photo Modal */}
      {selectedPhoto && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" 
          onClick={() => setSelectedPhoto(null)}
        >
          <div className="max-w-4xl max-h-4xl">
            <img
              src={selectedPhoto}
              alt="İş fotoğrafı"
              className="max-w-full max-h-full object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
}