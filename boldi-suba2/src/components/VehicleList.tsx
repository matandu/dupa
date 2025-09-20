import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatCurrencyWithHiding } from '../utils/dateHelpers';
import { Edit, Trash2, Filter, Eye, Download, Image, ArrowUpDown } from 'lucide-react';
import VehicleEditModal from './VehicleEditModal';
import { VehicleEntry } from '../types';

export default function VehicleList() {
  const { vehicleEntries, setVehicleEntries, settings } = useApp();
  const [editingEntry, setEditingEntry] = useState<VehicleEntry | null>(null);
  const [viewingEntry, setViewingEntry] = useState<VehicleEntry | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [sortField, setSortField] = useState<string>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState({
    plate: '',
    dateFrom: '',
    dateTo: '',
    status: 'all',
    unit: 'all'
  });

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedEntries = [...vehicleEntries].sort((a, b) => {
    let aValue: any = a[sortField as keyof VehicleEntry];
    let bValue: any = b[sortField as keyof VehicleEntry];
    
    // Handle date and time sorting
    if (sortField === 'date') {
      aValue = new Date(`${a.date}T${a.time}`);
      bValue = new Date(`${b.date}T${b.time}`);
    } else if (sortField === 'exitDate') {
      aValue = a.exitDate ? new Date(`${a.exitDate}T${a.exitTime || '00:00'}`) : new Date(0);
      bValue = b.exitDate ? new Date(`${b.exitDate}T${b.exitTime || '00:00'}`) : new Date(0);
    } else if (sortField === 'fee') {
      aValue = a.fee || 0;
      bValue = b.fee || 0;
    }
    
    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });
  const filteredEntries = sortedEntries.filter(entry => {
    if (filters.plate && !entry.plate.toLowerCase().includes(filters.plate.toLowerCase())) {
      return false;
    }
    if (filters.dateFrom && entry.date < filters.dateFrom) {
      return false;
    }
    if (filters.dateTo && entry.date > filters.dateTo) {
      return false;
    }
    if (filters.status !== 'all' && entry.status !== filters.status) {
      return false;
    }
    if (filters.unit !== 'all' && entry.unit !== filters.unit) {
      return false;
    }
    return true;
  });

  const handleDelete = (id: string) => {
    if (window.confirm('Bu kaydı silmek istediğinize emin misiniz?')) {
      setVehicleEntries(vehicleEntries.filter(entry => entry.id !== id));
    }
  };

  const handleEdit = (entry: VehicleEntry) => {
    setEditingEntry(entry);
  };

  const handleSaveEdit = (updatedEntry: VehicleEntry) => {
    setVehicleEntries(vehicleEntries.map(entry => 
      entry.id === updatedEntry.id ? updatedEntry : entry
    ));
    setEditingEntry(null);
  };

  const handleView = (entry: VehicleEntry) => {
    setViewingEntry(entry);
  };

  const downloadPhoto = (photoData: string, filename: string) => {
    const link = document.createElement('a');
    link.href = photoData;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const inputClass = `p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
    settings.theme === 'dark' 
      ? 'bg-gray-700 border-gray-600 text-white' 
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'} rounded-lg p-4`}>
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="w-4 h-4" />
          <h3 className="font-semibold">Filtreler</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <input
            type="text"
            placeholder="Plaka ara..."
            value={filters.plate}
            onChange={(e) => setFilters({ ...filters, plate: e.target.value })}
            className={inputClass}
          />
          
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
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className={inputClass}
          >
            <option value="all">Tüm Durumlar</option>
            <option value="parked">Otoparkta</option>
            <option value="released">Çıkış Yapılmış</option>
          </select>
          
          <select
            value={filters.unit}
            onChange={(e) => setFilters({ ...filters, unit: e.target.value })}
            className={inputClass}
          >
            <option value="all">Tüm Birimler</option>
            {settings.units.map(unit => (
              <option key={unit.id} value={unit.name}>{unit.name}</option>
            ))}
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
                  onClick={() => handleSort('plate')}
                  className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                >
                  <span>Plaka</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                <button
                  onClick={() => handleSort('towTruckPlate')}
                  className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                >
                  <span>Çekici</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                <button
                  onClick={() => handleSort('date')}
                  className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                >
                  <span>Giriş</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                <button
                  onClick={() => handleSort('exitDate')}
                  className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                >
                  <span>Çıkış</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Süre</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                <button
                  onClick={() => handleSort('fee')}
                  className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                >
                  <span>Ücret</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                <button
                  onClick={() => handleSort('status')}
                  className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                >
                  <span>Durum</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Fotoğraflar</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredEntries.map((entry) => (
              <tr key={entry.id} className={`${settings.theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}`}>
                <td className="px-4 py-3 font-medium">{entry.plate}</td>
                <td className="px-4 py-3">{entry.towTruckPlate}</td>
                <td className="px-4 py-3">
                  <div>
                    <div>{entry.date}</div>
                    <div className="text-sm opacity-70">{entry.time}</div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {entry.exitDate ? (
                    <div>
                      <div>{entry.exitDate}</div>
                      <div className="text-sm opacity-70">{entry.exitTime}</div>
                    </div>
                  ) : (
                    <span className="text-gray-500">-</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {entry.parkingDuration || '-'}
                </td>
                <td className="px-4 py-3">
                  {entry.fee ? formatCurrencyWithHiding(entry.fee, settings.hideAmounts) : '-'}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    entry.status === 'parked' 
                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  }`}>
                    {entry.status === 'parked' ? 'Otoparkta' : 'Çıkış Yapılmış'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex space-x-2">
                    {entry.documentPhoto && (
                      <button
                        onClick={() => setSelectedPhoto(entry.documentPhoto)}
                        className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                        title="Belge Fotoğrafı"
                      >
                        <Image className="w-4 h-4" />
                      </button>
                    )}
                    {entry.vehiclePhoto && (
                      <button
                        onClick={() => setSelectedPhoto(entry.vehiclePhoto)}
                        className="text-green-600 hover:text-green-800 p-1 rounded transition-colors"
                        title="Araç Fotoğrafı"
                      >
                        <Image className="w-4 h-4" />
                      </button>
                    )}
                    {entry.exitDocumentPhoto && (
                      <button
                        onClick={() => setSelectedPhoto(entry.exitDocumentPhoto)}
                        className="text-purple-600 hover:text-purple-800 p-1 rounded transition-colors"
                        title="Çıkış Belgesi"
                      >
                        <Image className="w-4 h-4" />
                      </button>
                    )}
                    {!entry.documentPhoto && !entry.vehiclePhoto && !entry.exitDocumentPhoto && (
                      <span className="text-gray-400">-</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleView(entry)}
                      className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                      title="Detayları Görüntüle"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(entry)}
                      className="text-green-600 hover:text-green-800 p-1 rounded transition-colors"
                      title="Düzenle"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(entry.id)}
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

      {filteredEntries.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          Kayıt bulunamadı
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
              alt="Fotoğraf"
              className="max-w-full max-h-full object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
      {/* Edit Modal */}
      {editingEntry && (
        <VehicleEditModal
          entry={editingEntry}
          onClose={() => setEditingEntry(null)}
          onSave={handleSaveEdit}
        />
      )}

      {/* View Modal */}
      {viewingEntry && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold">Araç Detayları</h2>
              <button
                onClick={() => setViewingEntry(null)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <Eye className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Temel Bilgiler */}
              <div>
                <h3 className="text-lg font-medium mb-4">Temel Bilgiler</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Plaka</p>
                    <p className="font-medium">{viewingEntry.plate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Çekici</p>
                    <p className="font-medium">{viewingEntry.towTruckPlate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Marka/Model</p>
                    <p className="font-medium">{viewingEntry.brand} {viewingEntry.model}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Bağlama Sebebi</p>
                    <p className="font-medium">{viewingEntry.reason}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Bağlayan Birim</p>
                    <p className="font-medium">{viewingEntry.unit}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Durum</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      viewingEntry.status === 'parked' 
                        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                        : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    }`}>
                      {viewingEntry.status === 'parked' ? 'Otoparkta' : 'Çıkış Yapılmış'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Giriş Bilgileri */}
              <div>
                <h3 className="text-lg font-medium mb-4">Giriş Bilgileri</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Giriş Tarihi</p>
                    <p className="font-medium">{viewingEntry.date}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Giriş Saati</p>
                    <p className="font-medium">{viewingEntry.time}</p>
                  </div>
                </div>
              </div>

              {/* Çıkış Bilgileri */}
              {viewingEntry.status === 'released' && (
                <div>
                  <h3 className="text-lg font-medium mb-4">Çıkış Bilgileri</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Çıkış Tarihi</p>
                      <p className="font-medium">{viewingEntry.exitDate || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Çıkış Saati</p>
                      <p className="font-medium">{viewingEntry.exitTime || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Park Süresi</p>
                      <p className="font-medium">{viewingEntry.parkingDuration || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Ücret</p>
                      <p className="font-medium">{viewingEntry.fee ? formatCurrencyWithHiding(viewingEntry.fee, settings.hideAmounts) : '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Teslim Eden</p>
                      <p className="font-medium">{viewingEntry.deliveredBy || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Teslim Alan</p>
                      <p className="font-medium">{viewingEntry.receivedBy || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">TC Kimlik</p>
                      <p className="font-medium">{viewingEntry.receivedByTC || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Telefon</p>
                      <p className="font-medium">{viewingEntry.receivedByPhone || '-'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Açıklama */}
              {viewingEntry.description && (
                <div>
                  <h3 className="text-lg font-medium mb-4">Açıklama</h3>
                  <p className="text-gray-700 dark:text-gray-300">{viewingEntry.description}</p>
                </div>
              )}

              {/* Fotoğraflar */}
              {(viewingEntry.documentPhoto || viewingEntry.vehiclePhoto || viewingEntry.exitDocumentPhoto) && (
                <div>
                  <h3 className="text-lg font-medium mb-4">Fotoğraflar</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {viewingEntry.documentPhoto && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm text-gray-600 dark:text-gray-400">Belge Fotoğrafı</p>
                          <button
                            onClick={() => downloadPhoto(viewingEntry.documentPhoto!, `${viewingEntry.plate}_belge.jpg`)}
                            className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                            title="İndir"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                        <img
                          src={viewingEntry.documentPhoto}
                          alt="Belge fotoğrafı"
                          className="w-full h-48 object-cover rounded-lg border cursor-pointer"
                          onClick={() => window.open(viewingEntry.documentPhoto, '_blank')}
                        />
                      </div>
                    )}
                    {viewingEntry.vehiclePhoto && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm text-gray-600 dark:text-gray-400">Araç Fotoğrafı</p>
                          <button
                            onClick={() => downloadPhoto(viewingEntry.vehiclePhoto!, `${viewingEntry.plate}_arac.jpg`)}
                            className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                            title="İndir"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                        <img
                          src={viewingEntry.vehiclePhoto}
                          alt="Araç fotoğrafı"
                          className="w-full h-48 object-cover rounded-lg border cursor-pointer"
                          onClick={() => window.open(viewingEntry.vehiclePhoto, '_blank')}
                        />
                      </div>
                    )}
                    {viewingEntry.exitDocumentPhoto && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm text-gray-600 dark:text-gray-400">Çıkış Belgesi</p>
                          <button
                            onClick={() => downloadPhoto(viewingEntry.exitDocumentPhoto!, `${viewingEntry.plate}_cikis_belge.jpg`)}
                            className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                            title="İndir"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                        <img
                          src={viewingEntry.exitDocumentPhoto}
                          alt="Çıkış belgesi"
                          className="w-full h-48 object-cover rounded-lg border cursor-pointer"
                          onClick={() => window.open(viewingEntry.exitDocumentPhoto, '_blank')}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end p-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setViewingEntry(null)}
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