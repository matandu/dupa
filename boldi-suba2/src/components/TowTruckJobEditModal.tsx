import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TowTruckJob } from '../types';
import { X, Save, Camera, Upload } from 'lucide-react';
import { formatDateTime } from '../utils/dateHelpers';

interface TowTruckJobEditModalProps {
  job: TowTruckJob;
  onClose: () => void;
  onSave: (updatedJob: TowTruckJob) => void;
}

export default function TowTruckJobEditModal({ job, onClose, onSave }: TowTruckJobEditModalProps) {
  const { settings } = useApp();
  const [formData, setFormData] = useState<TowTruckJob>({ ...job });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Eğer veresiye ödeme nakit veya hesaba çevriliyorsa, ödeme tarihini güncelle
    const updatedJob = {
      ...formData,
      vehiclePlate: formData.vehiclePlate?.toUpperCase() || '',
      paymentDate: formData.paymentMethod !== job.originalPaymentMethod && 
                   job.originalPaymentMethod === 'credit' && 
                   formData.paymentMethod !== 'credit'
                   ? formatDateTime(new Date()).date
                   : formData.paymentDate
    };
    
    onSave(updatedJob);
    onClose();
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

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'cash': return 'Nakit';
      case 'bank': return 'Hesap';
      case 'credit': return 'Veresiye';
      default: return method;
    }
  };

  const inputClass = `w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
    settings.theme === 'dark' 
      ? 'bg-gray-700 border-gray-600 text-white' 
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold">İş Kaydını Düzenle</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Temel Bilgiler */}
          <div>
            <h3 className="text-lg font-medium mb-4">Temel Bilgiler</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Çekici Seçin *</label>
                <select
                  value={formData.truckPlate}
                  onChange={(e) => setFormData({ ...formData, truckPlate: e.target.value })}
                  className={inputClass}
                  required
                >
                  {settings.towTrucks.map((truck) => (
                    <option key={truck.id} value={truck.plate}>
                      {truck.plate} - {truck.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Çekilen Araç Plakası</label>
                <input
                  type="text"
                  value={formData.vehiclePlate || ''}
                  onChange={(e) => setFormData({ ...formData, vehiclePlate: e.target.value.toUpperCase() })}
                  className={inputClass}
                  placeholder="34ABC123"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Telefon Numarası</label>
                <input
                  type="tel"
                  value={formData.phoneNumber || ''}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  className={inputClass}
                  placeholder="05551234567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Tarih *</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">İş Tipi *</label>
                <div className={`${inputClass} bg-gray-100 dark:bg-gray-600`}>
                  Gelir (Giderler "Gider Ekleme" sayfasından yapılır)
                </div>
              </div>
            </div>
          </div>

          {/* Konum Bilgileri */}
          <div>
            <h3 className="text-lg font-medium mb-4">Konum Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Alındığı Konum</label>
                <input
                  type="text"
                  value={formData.pickupLocation || ''}
                  onChange={(e) => setFormData({ ...formData, pickupLocation: e.target.value })}
                  className={inputClass}
                  placeholder="Örn: Atatürk Caddesi No:15"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Götürüldüğü Konum</label>
                <input
                  type="text"
                  value={formData.dropoffLocation || ''}
                  onChange={(e) => setFormData({ ...formData, dropoffLocation: e.target.value })}
                  className={inputClass}
                  placeholder="Örn: Karakayalar Otoparkı"
                />
              </div>
            </div>
          </div>

          {/* Ödeme Bilgileri */}
          <div>
            <h3 className="text-lg font-medium mb-4">Ödeme Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Ödeme Şekli *
                  {job.originalPaymentMethod === 'credit' && formData.paymentMethod !== 'credit' && (
                    <span className="ml-2 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                      Veresiye → {getPaymentMethodLabel(formData.paymentMethod)}
                    </span>
                  )}
                </label>
                <select
                  value={formData.paymentMethod || 'cash'}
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
                <label className="block text-sm font-medium mb-2">Tutar (₺) *</label>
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
            </div>
          </div>

          {/* Açıklama */}
          <div>
            <label className="block text-sm font-medium mb-2">İş Açıklaması *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={inputClass}
              rows={3}
              placeholder="İş detaylarını açıklayın..."
              required
            />
          </div>

          {/* Fotoğraf */}
          <div>
            <label className="block text-sm font-medium mb-2">Fotoğraf (Opsiyonel)</label>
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
                  <span className="text-sm">Fotoğraf mevcut</span>
                </div>
              )}
            </div>
            {formData.photo && (
              <div className="mt-4">
                <img
                  src={formData.photo}
                  alt="İş fotoğrafı"
                  className="max-w-xs h-32 object-cover rounded-lg border"
                />
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Kaydet</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}