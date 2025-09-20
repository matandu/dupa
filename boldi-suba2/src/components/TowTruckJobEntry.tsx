import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDateTime } from '../utils/dateHelpers';
import { v4 as uuidv4 } from 'uuid';
import { Camera, Upload } from 'lucide-react';

export default function TowTruckJobEntry() {
  const { towTruckJobs, setTowTruckJobs, settings, systemNotifications, setSystemNotifications } = useApp();
  const [formData, setFormData] = useState(() => {
    const now = new Date();
    const { date } = formatDateTime(now);
    return {
      truckPlate: '',
      date,
      description: '',
      amount: 0,
      photo: '',
      vehiclePlate: '',
      pickupLocation: '',
      dropoffLocation: '',
      paymentMethod: 'cash' as 'cash' | 'bank' | 'credit'
    };
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newJob = {
      id: uuidv4(),
      ...formData,
      type: 'income' as const,
      vehiclePlate: formData.vehiclePlate.toUpperCase(),
      originalPaymentMethod: formData.paymentMethod,
      paymentDate: formData.date
    };

    setTowTruckJobs([...towTruckJobs, newJob]);
    
    // Add system notification
    const jobNotification = {
      id: uuidv4(),
      type: 'system' as const,
      title: 'Çekici İşi Kaydedildi',
      message: `${formData.truckPlate} - ${formData.amount}₺ iş kaydı eklendi`,
      timestamp: Date.now(),
      isRead: false,
      priority: 'low' as const,
      relatedId: newJob.id
    };
    
    setSystemNotifications(prev => [jobNotification, ...prev]);
    
    // Reset form
    const now = new Date();
    const { date } = formatDateTime(now);
    setFormData({
      truckPlate: '',
      date,
      description: '',
      amount: 0,
      photo: '',
      vehiclePlate: '',
      pickupLocation: '',
      dropoffLocation: '',
      paymentMethod: 'cash'
    });

  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData({ ...formData, photo: event.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const inputClass = `w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
    settings.theme === 'dark' 
      ? 'bg-gray-700 border-gray-600 text-white' 
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2">
            Çekici Seçin *
          </label>
          <select
            value={formData.truckPlate}
            onChange={(e) => setFormData({ ...formData, truckPlate: e.target.value })}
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
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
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
          <label className="block text-sm font-medium mb-2">
            Çekilen Araç Plakası
          </label>
          <input
            type="text"
            value={formData.vehiclePlate}
            onChange={(e) => setFormData({ ...formData, vehiclePlate: e.target.value.toUpperCase() })}
            className={inputClass}
            placeholder="34ABC123"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Telefon Numarası
          </label>
          <input
            type="tel"
            value={formData.phoneNumber || ''}
            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
            className={inputClass}
            placeholder="05551234567"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2">
            İş Açıklaması *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className={inputClass}
            rows={3}
            placeholder="İş detaylarını açıklayın..."
            required
          />
        </div>

        <div className="md:col-span-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Alındığı Konum
              </label>
              <input
                type="text"
                value={formData.pickupLocation}
                onChange={(e) => setFormData({ ...formData, pickupLocation: e.target.value })}
                className={inputClass}
                placeholder="Örn: Atatürk Caddesi No:15"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Götürüldüğü Konum
              </label>
              <input
                type="text"
                value={formData.dropoffLocation}
                onChange={(e) => setFormData({ ...formData, dropoffLocation: e.target.value })}
                className={inputClass}
                placeholder="Örn: Karakayalar Otoparkı"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Ödeme Şekli *
          </label>
          <select
            value={formData.paymentMethod}
            onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as 'cash' | 'bank' | 'credit' })}
            className={inputClass}
            required
          >
            <option value="cash">Nakit</option>
            <option value="bank">Hesap</option>
            <option value="credit">Veresiye</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Tutar (₺) *
          </label>
          <input
            type="number"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
            className={inputClass}
            placeholder="0"
            min="0"
            step="0.01"
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2">
            Fotoğraf (Opsiyonel)
          </label>
          <div className="flex items-center space-x-4">
            <label className={`flex items-center space-x-2 px-4 py-2 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
              settings.theme === 'dark' 
                ? 'border-gray-600 hover:border-gray-500 bg-gray-700' 
                : 'border-gray-300 hover:border-gray-400 bg-gray-50'
            }`}>
              <Camera className="w-5 h-5" />
              <span>Fotoğraf Seç</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            {formData.photo && (
              <div className="flex items-center space-x-2 text-green-600">
                <Upload className="w-4 h-4" />
                <span className="text-sm">Fotoğraf yüklendi</span>
              </div>
            )}
          </div>
          {formData.photo && (
            <div className="mt-4">
              <img
                src={formData.photo}
                alt="Yüklenen fotoğraf"
                className="max-w-xs h-32 object-cover rounded-lg border"
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
        >
          İş Kaydını Oluştur
        </button>
      </div>
    </form>
  );
}