import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDateTime } from '../utils/dateHelpers';
import { v4 as uuidv4 } from 'uuid';
import { Camera, Upload } from 'lucide-react';

export default function VehicleEntry() {
  const { vehicleEntries, setVehicleEntries, settings, addNotification, systemNotifications, setSystemNotifications } = useApp();
  const [isMobile, setIsMobile] = useState(false);
  const [formData, setFormData] = useState(() => {
    const now = new Date();
    const { date, time } = formatDateTime(now);
    return {
      plate: '',
      towTruckPlate: '',
      date,
      time,
      reason: '',
      brand: '',
      model: '',
      description: '',
      unit: '',
      documentPhoto: '',
      vehiclePhoto: ''
    };
  });

  // Initialize unit when settings are loaded
  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  React.useEffect(() => {
    if (settings?.units?.length > 0 && !formData.unit) {
      setFormData(prev => ({
        ...prev,
        unit: settings.units[0].name
      }));
    }
  }, [settings?.units]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.plate.trim()) {
      addNotification({ type: 'error', message: 'Lütfen plaka giriniz' });
      return;
    }

    if (!formData.towTruckPlate) {
      addNotification({ type: 'error', message: 'Lütfen çekici seçiniz' });
      return;
    }

    if (!formData.reason.trim()) {
      addNotification({ type: 'error', message: 'Lütfen bağlama sebebi giriniz' });
      return;
    }

    if (!formData.unit) {
      addNotification({ type: 'error', message: 'Lütfen bağlayan birim seçiniz' });
      return;
    }
    
    const newEntry = {
      id: uuidv4(),
      ...formData,
      plate: formData.plate.toUpperCase(),
      towTruckPlate: formData.towTruckPlate.toUpperCase(),
      status: 'parked' as const
    };

    setVehicleEntries([...vehicleEntries, newEntry]);
    
    // Add system notification
    const successNotification = {
      id: uuidv4(),
      type: 'system' as const,
      title: 'Araç Girişi Kaydedildi',
      message: `${newEntry.plate} plakası otoparka kaydedildi`,
      timestamp: Date.now(),
      isRead: false,
      priority: 'low' as const,
      relatedId: newEntry.id
    };
    
    setSystemNotifications(prev => [successNotification, ...prev]);
    
    // Reset form
    const now = new Date();
    const { date, time } = formatDateTime(now);
    setFormData({
      plate: '',
      towTruckPlate: '',
      date,
      time,
      reason: '',
      brand: '',
      model: '',
      description: '',
      unit: settings?.units?.[0]?.name || '',
      documentPhoto: '',
      vehiclePhoto: ''
    });

  };

  const handleDocumentPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData({ ...formData, documentPhoto: event.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVehiclePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData({ ...formData, vehiclePhoto: event.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const inputClass = `w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
    settings.theme === 'dark' 
      ? 'bg-gray-700 border-gray-600 text-white' 
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  // Loading state check
  if (!settings || !settings.towTrucks || !settings.units) {
    return (
      <div className="text-center py-8">
        <p>Ayarlar yükleniyor...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-1 md:grid-cols-2 gap-6'}`}>
        <div>
          <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
            Plaka *
          </label>
          <input
            type="text"
            value={formData.plate}
            onChange={(e) => setFormData({ ...formData, plate: e.target.value.toUpperCase() })}
            className={inputClass}
            placeholder="34ABC123"
            required
          />
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
            Çekici Plakası *
          </label>
          <select
            value={formData.towTruckPlate}
            onChange={(e) => setFormData({ ...formData, towTruckPlate: e.target.value })}
            className={inputClass}
            required
          >
            <option value="">Çekici Seçin</option>
            {settings.towTrucks.map((truck) => (
              <option key={truck.id} value={truck.plate}>
                {truck.plate} - {truck.name}
              </option>
            ))}
          </select>
          {settings.towTrucks.length === 0 && (
            <p className="text-sm text-red-500 mt-1">
              Çekici bulunamadı. Lütfen ayarlardan çekici ekleyiniz.
            </p>
          )}
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
            Tarih *
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
            Saat *
          </label>
          <input
            type="time"
            value={formData.time}
            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
            Bağlama Sebebi *
          </label>
          <input
            type="text"
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            className={inputClass}
            placeholder="Yasak park"
            required
          />
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
            Bağlayan Birim *
          </label>
          <select
            value={formData.unit}
            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            className={inputClass}
            required
          >
            <option value="">Birim Seçin</option>
            {settings.units.map((unit) => (
              <option key={unit.id} value={unit.name}>
                {unit.name}
              </option>
            ))}
          </select>
          {settings.units.length === 0 && (
            <p className="text-sm text-red-500 mt-1">
              Birim bulunamadı. Lütfen ayarlardan birim ekleyiniz.
            </p>
          )}
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
            Marka/Model
          </label>
          <input
            type="text"
            value={formData.brandModel}
            onChange={(e) => setFormData({ ...formData, brandModel: e.target.value })}
            className={inputClass}
            placeholder="Toyota Corolla"
          />
        </div>
      </div>

      <div>
        <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
          Açıklama
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className={inputClass}
          rows={3}
          placeholder="Ek bilgiler..."
        />
      </div>

      {/* Fotoğraf Yükleme */}
      <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-1 md:grid-cols-2 gap-6'}`}>
        <div>
          <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
            Belge Fotoğrafı (Opsiyonel)
          </label>
          <div className="flex items-center space-x-4">
            <label className={`flex items-center space-x-2 px-4 py-2 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
              settings.theme === 'dark' 
                ? 'border-gray-600 hover:border-gray-500 bg-gray-700' 
                : 'border-gray-300 hover:border-gray-400 bg-gray-50'
            }`}>
              <Camera className="w-5 h-5" />
              <span>Belge Seç</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleDocumentPhotoUpload}
                className="hidden"
              />
            </label>
            {formData.documentPhoto && (
              <div className="flex items-center space-x-2 text-green-600">
                <Upload className="w-4 h-4" />
                <span className="text-sm">Belge yüklendi</span>
              </div>
            )}
          </div>
          {formData.documentPhoto && (
            <div className="mt-4">
              <img
                src={formData.documentPhoto}
                alt="Belge fotoğrafı"
                className="max-w-xs h-32 object-cover rounded-lg border"
              />
            </div>
          )}
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
            Araç Fotoğrafı (Opsiyonel)
          </label>
          <div className="flex items-center space-x-4">
            <label className={`flex items-center space-x-2 px-4 py-2 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
              settings.theme === 'dark' 
                ? 'border-gray-600 hover:border-gray-500 bg-gray-700' 
                : 'border-gray-300 hover:border-gray-400 bg-gray-50'
            }`}>
              <Camera className="w-5 h-5" />
              <span>Araç Seç</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleVehiclePhotoUpload}
                className="hidden"
              />
            </label>
            {formData.vehiclePhoto && (
              <div className="flex items-center space-x-2 text-green-600">
                <Upload className="w-4 h-4" />
                <span className="text-sm">Araç fotoğrafı yüklendi</span>
              </div>
            )}
          </div>
          {formData.vehiclePhoto && (
            <div className="mt-4">
              <img
                src={formData.vehiclePhoto}
                alt="Araç fotoğrafı"
                className="max-w-xs h-32 object-cover rounded-lg border"
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className={`bg-blue-600 hover:bg-blue-700 text-white font-medium ${isMobile ? 'py-3 px-4 text-sm w-full' : 'py-3 px-6'} rounded-lg transition-colors touch-target`}
          disabled={settings.towTrucks.length === 0 || settings.units.length === 0}
        >
          Kaydı Tamamla
        </button>
      </div>
    </form>
  );
}