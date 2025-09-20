import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDateTime, calculateParkingDuration, isNightTow } from '../utils/dateHelpers';
import { AlertTriangle, Search, Image, Download, Upload } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function VehicleExit() {
  const { vehicleEntries, setVehicleEntries, settings, addNotification, systemNotifications, setSystemNotifications } = useApp();
  const [searchPlate, setSearchPlate] = useState('');
  const [quickExitVehicles, setQuickExitVehicles] = useState<any[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [exitDocumentPhoto, setExitDocumentPhoto] = useState('');
  const [exitData, setExitData] = useState(() => {
    const now = new Date();
    const { date, time } = formatDateTime(now);
    return {
      exitDate: date,
      exitTime: time,
      deliveredBy: '',
      receivedBy: '',
      receivedByTC: '',
      receivedByPhone: '',
      fee: 0
    };
  });

  // Get parked vehicles for quick exit
  React.useEffect(() => {
    const parkedVehicles = vehicleEntries
      .filter(v => v.status === 'parked')
      .sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime())
      .slice(0, 12); // Show max 12 vehicles
    setQuickExitVehicles(parkedVehicles);
  }, [vehicleEntries]);

  const handleSearch = () => {
    const entry = vehicleEntries.find(v => 
      v.plate.toLowerCase() === searchPlate.toLowerCase() && v.status === 'parked'
    );
    
    if (entry) {
      setSelectedEntry(entry);
      // Check if it's a night tow
      if (isNightTow(entry.time)) {
        const nightTowNotification = {
          id: uuidv4(),
          type: 'warning' as const,
          title: 'Gece Çekimi Uyarısı',
          message: `${entry.plate} plakası 22:00-07:00 saatleri arasında çekilmiştir`,
          timestamp: Date.now(),
          isRead: false,
          priority: 'medium' as const,
          relatedId: entry.id
        };
        
        setSystemNotifications(prev => [nightTowNotification, ...prev]);
      }
    } else {
      addNotification({ type: 'error', message: 'Otoparkta böyle bir araç bulunamadı!' });
      setSelectedEntry(null);
    }
  };

  const handleExit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedEntry) return;

    const parkingDuration = calculateParkingDuration(
      selectedEntry.date, 
      selectedEntry.time, 
      exitData.exitDate, 
      exitData.exitTime
    );

    const updatedEntry = {
      ...selectedEntry,
      ...exitData,
      exitDocumentPhoto,
      status: 'released' as const,
      parkingDuration,
      isNightTow: isNightTow(selectedEntry.time)
    };

    setVehicleEntries(
      vehicleEntries.map(entry => 
        entry.id === selectedEntry.id ? updatedEntry : entry
      )
    );

    // Add system notification
    const exitNotification = {
      id: uuidv4(),
      type: 'system' as const,
      title: 'Araç Çıkışı Tamamlandı',
      message: `${updatedEntry.plate} plakası otoparktan çıkış yaptı`,
      timestamp: Date.now(),
      isRead: false,
      priority: 'low' as const,
      relatedId: updatedEntry.id
    };
    
    setSystemNotifications(prev => [exitNotification, ...prev]);
    
    setSelectedEntry(null);
    setSearchPlate('');
    setExitDocumentPhoto('');
  };

  const handleQuickExit = (entry: any) => {
    setSelectedEntry(entry);
    setSearchPlate(entry.plate);
    // Check if it's a night tow
    if (isNightTow(entry.time)) {
      const nightTowNotification = {
        id: uuidv4(),
        type: 'warning' as const,
        title: 'Gece Çekimi Uyarısı',
        message: `${entry.plate} plakası 22:00-07:00 saatleri arasında çekilmiştir`,
        timestamp: Date.now(),
        isRead: false,
        priority: 'medium' as const,
        relatedId: entry.id
      };
      
      setSystemNotifications(prev => [nightTowNotification, ...prev]);
    }
  };

  const handleExitDocumentPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setExitDocumentPhoto(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const downloadPhoto = (photoData: string, filename: string) => {
    const link = document.createElement('a');
    link.href = photoData;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const inputClass = `w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
    settings.theme === 'dark' 
      ? 'bg-gray-700 border-gray-600 text-white' 
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  return (
    <div className="space-y-6">
      {/* Quick Exit Section */}
      {quickExitVehicles.length > 0 && (
        <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6`}>
          <h3 className="text-lg font-semibold mb-4">Hızlı Çıkış - Otoparkta Bulunan Araçlar</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {quickExitVehicles.map((vehicle) => {
              const entryDate = new Date(`${vehicle.date}T${vehicle.time}`);
              const now = new Date();
              const daysDiff = Math.floor((now.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
              
              return (
                <button
                  key={vehicle.id}
                  onClick={() => handleQuickExit(vehicle)}
                  className={`p-3 rounded-lg border-2 transition-all hover:scale-105 ${
                    selectedEntry?.id === vehicle.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : settings.theme === 'dark'
                      ? 'border-gray-600 bg-gray-700 hover:border-gray-500'
                      : 'border-gray-300 bg-gray-50 hover:border-gray-400'
                  }`}
                >
                  <div className="text-center">
                    <div className="font-bold text-lg">{vehicle.plate}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {vehicle.date}
                    </div>
                    <div className="text-xs text-gray-500">
                      {daysDiff} gün
                    </div>
                    {isNightTow(vehicle.time) && (
                      <div className="text-xs bg-orange-500 text-white px-1 py-0.5 rounded mt-1">
                        Gece
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Search Section */}
      <div className="flex space-x-4">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-2">
            Plaka Ara
          </label>
          <input
            type="text"
            value={searchPlate}
            onChange={(e) => setSearchPlate(e.target.value.toUpperCase())}
            className={inputClass}
            placeholder="34ABC123"
          />
        </div>
        <div className="flex items-end">
          <button
            onClick={handleSearch}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center space-x-2"
          >
            <Search className="w-4 h-4" />
            <span>Ara</span>
          </button>
        </div>
      </div>

      {/* Vehicle Info */}
      {selectedEntry && (
        <div className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'} rounded-lg p-6`}>
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            Araç Bilgileri
            {isNightTow(selectedEntry.time) && (
              <span className="ml-2 bg-orange-500 text-white px-2 py-1 rounded text-sm flex items-center">
                <AlertTriangle className="w-4 h-4 mr-1" />
                Gece Çekimi
              </span>
            )}
          </h3>
          
          {/* Parking Duration Info */}
          <div className={`${settings.theme === 'dark' ? 'bg-blue-900' : 'bg-blue-50'} rounded-lg p-4 mb-4`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 dark:text-blue-400">Otoparkta Geçen Süre</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-300">
                  {(() => {
                    const now = new Date();
                    const entryDateTime = new Date(`${selectedEntry.date}T${selectedEntry.time}`);
                    
                    // Gün farkını hesapla (giriş ve çıkış günleri dahil)
                    const entryDateOnly = new Date(entryDateTime.getFullYear(), entryDateTime.getMonth(), entryDateTime.getDate());
                    const nowDateOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                    const daysDifference = Math.floor((nowDateOnly.getTime() - entryDateOnly.getTime()) / (1000 * 60 * 60 * 24)) + 1;
                    
                    if (daysDifference === 1) {
                      return `1 gün`;
                    } else {
                      return `${daysDifference} gün`;
                    }
                  })()}
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-400">
                  Giriş: {selectedEntry.date} {selectedEntry.time}
                </p>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p><strong>Plaka:</strong> {selectedEntry.plate}</p>
              <p><strong>Çekici:</strong> {selectedEntry.towTruckPlate}</p>
            </div>
            <div>
              <p><strong>Bağlama Sebebi:</strong> {selectedEntry.reason}</p>
              <p><strong>Bağlayan Birim:</strong> {selectedEntry.unit}</p>
              <p><strong>Marka/Model:</strong> {selectedEntry.brand} {selectedEntry.model}</p>
            </div>
          </div>

          {/* Fotoğraf Görüntüleme */}
          {(selectedEntry.documentPhoto || selectedEntry.vehiclePhoto || selectedEntry.exitDocumentPhoto) && (
            <div className="mt-6">
              <h4 className="text-lg font-semibold mb-4">Fotoğraflar</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {selectedEntry.documentPhoto && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium">Belge Fotoğrafı</p>
                      <button
                        onClick={() => downloadPhoto(selectedEntry.documentPhoto, `${selectedEntry.plate}_belge.jpg`)}
                        className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                        title="İndir"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                    <img
                      src={selectedEntry.documentPhoto}
                      alt="Belge fotoğrafı"
                      className="w-full h-48 object-cover rounded-lg border cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => setSelectedPhoto(selectedEntry.documentPhoto)}
                    />
                  </div>
                )}
                {selectedEntry.vehiclePhoto && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium">Araç Fotoğrafı</p>
                      <button
                        onClick={() => downloadPhoto(selectedEntry.vehiclePhoto, `${selectedEntry.plate}_arac.jpg`)}
                        className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                        title="İndir"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                    <img
                      src={selectedEntry.vehiclePhoto}
                      alt="Araç fotoğrafı"
                      className="w-full h-48 object-cover rounded-lg border cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => setSelectedPhoto(selectedEntry.vehiclePhoto)}
                    />
                  </div>
                )}
                {selectedEntry.exitDocumentPhoto && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium">Çıkış Belgesi</p>
                      <button
                        onClick={() => downloadPhoto(selectedEntry.exitDocumentPhoto, `${selectedEntry.plate}_cikis_belge.jpg`)}
                        className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                        title="İndir"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                    <img
                      src={selectedEntry.exitDocumentPhoto}
                      alt="Çıkış belgesi"
                      className="w-full h-48 object-cover rounded-lg border cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => setSelectedPhoto(selectedEntry.exitDocumentPhoto)}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
          {/* Exit Form */}
          <form onSubmit={handleExit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Çıkış Tarihi *
                </label>
                <input
                  type="date"
                  value={exitData.exitDate}
                  onChange={(e) => setExitData({ ...exitData, exitDate: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Çıkış Saati *
                </label>
                <input
                  type="time"
                  value={exitData.exitTime}
                  onChange={(e) => setExitData({ ...exitData, exitTime: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Teslim Eden Kişi *
                </label>
                <input
                  type="text"
                  value={exitData.deliveredBy}
                  onChange={(e) => setExitData({ ...exitData, deliveredBy: e.target.value })}
                  className={inputClass}
                  placeholder="Memur adı"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Teslim Alan Kişi *
                </label>
                <input
                  type="text"
                  value={exitData.receivedBy}
                  onChange={(e) => setExitData({ ...exitData, receivedBy: e.target.value })}
                  className={inputClass}
                  placeholder="Kişi adı"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  TC Kimlik No *
                </label>
                <input
                  type="text"
                  value={exitData.receivedByTC}
                  onChange={(e) => setExitData({ ...exitData, receivedByTC: e.target.value })}
                  className={inputClass}
                  placeholder="12345678901"
                  maxLength={11}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Telefon *
                </label>
                <input
                  type="tel"
                  value={exitData.receivedByPhone}
                  onChange={(e) => setExitData({ ...exitData, receivedByPhone: e.target.value })}
                  className={inputClass}
                  placeholder="05551234567"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">
                  Ücret (₺) *
                </label>
                <input
                  type="number"
                  value={exitData.fee}
                  onChange={(e) => setExitData({ ...exitData, fee: parseFloat(e.target.value) || 0 })}
                  className={inputClass}
                  placeholder="0"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">
                Çıkış Belgesi Fotoğrafı (Opsiyonel)
              </label>
              <div className="flex items-center space-x-4">
                <label className={`flex items-center space-x-2 px-4 py-2 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                  settings.theme === 'dark' 
                    ? 'border-gray-600 hover:border-gray-500 bg-gray-700' 
                    : 'border-gray-300 hover:border-gray-400 bg-gray-50'
                }`}>
                  <Image className="w-5 h-5" />
                  <span>Çıkış Belgesi Seç</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleExitDocumentPhotoUpload}
                    className="hidden"
                  />
                </label>
                {exitDocumentPhoto && (
                  <div className="flex items-center space-x-2 text-green-600">
                    <Upload className="w-4 h-4" />
                    <span className="text-sm">Çıkış belgesi yüklendi</span>
                  </div>
                )}
              </div>
              {exitDocumentPhoto && (
                <div className="mt-4">
                  <img
                    src={exitDocumentPhoto}
                    alt="Çıkış belgesi"
                    className="max-w-xs h-32 object-cover rounded-lg border"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
              >
                Çıkışı Tamamla
              </button>
            </div>
          </form>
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
    </div>
  );
}