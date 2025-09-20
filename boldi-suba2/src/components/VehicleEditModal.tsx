import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { VehicleEntry } from '../types';
import { X, Save, Camera, Upload } from 'lucide-react';

interface VehicleEditModalProps {
  entry: VehicleEntry;
  onClose: () => void;
  onSave: (updatedEntry: VehicleEntry) => void;
}

export default function VehicleEditModal({ entry, onClose, onSave }: VehicleEditModalProps) {
  const { settings } = useApp();
  const [formData, setFormData] = useState<VehicleEntry>({ ...entry });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold">Araç Kaydını Düzenle</h2>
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
                <label className="block text-sm font-medium mb-2">Plaka *</label>
                <input
                  type="text"
                  value={formData.plate}
                  onChange={(e) => setFormData({ ...formData, plate: e.target.value.toUpperCase() })}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Çekici Plakası *</label>
                <select
                  value={formData.towTruckPlate}
                  onChange={(e) => setFormData({ ...formData, towTruckPlate: e.target.value })}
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
                <label className="block text-sm font-medium mb-2">Marka</label>
                <input
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Model</label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Bağlama Sebebi *</label>
                <input
                  type="text"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Bağlayan Birim *</label>
                <select
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  className={inputClass}
                  required
                >
                  {settings.units.map((unit) => (
                    <option key={unit.id} value={unit.name}>
                      {unit.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Giriş Bilgileri */}
          <div>
            <h3 className="text-lg font-medium mb-4">Giriş Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Giriş Tarihi *</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Giriş Saati *</label>
                <input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>
            </div>
          </div>

          {/* Çıkış Bilgileri (Eğer çıkış yapılmışsa) */}
          {formData.status === 'released' && (
            <div>
              <h3 className="text-lg font-medium mb-4">Çıkış Bilgileri</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Çıkış Tarihi</label>
                  <input
                    type="date"
                    value={formData.exitDate || ''}
                    onChange={(e) => setFormData({ ...formData, exitDate: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Çıkış Saati</label>
                  <input
                    type="time"
                    value={formData.exitTime || ''}
                    onChange={(e) => setFormData({ ...formData, exitTime: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Teslim Eden Kişi</label>
                  <input
                    type="text"
                    value={formData.deliveredBy || ''}
                    onChange={(e) => setFormData({ ...formData, deliveredBy: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Teslim Alan Kişi</label>
                  <input
                    type="text"
                    value={formData.receivedBy || ''}
                    onChange={(e) => setFormData({ ...formData, receivedBy: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">TC Kimlik No</label>
                  <input
                    type="text"
                    value={formData.receivedByTC || ''}
                    onChange={(e) => setFormData({ ...formData, receivedByTC: e.target.value })}
                    className={inputClass}
                    maxLength={11}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Telefon</label>
                  <input
                    type="tel"
                    value={formData.receivedByPhone || ''}
                    onChange={(e) => setFormData({ ...formData, receivedByPhone: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2">Ücret (₺)</label>
                  <input
                    type="number"
                    value={formData.fee || 0}
                    onChange={(e) => setFormData({ ...formData, fee: parseFloat(e.target.value) || 0 })}
                    className={inputClass}
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Açıklama */}
          <div>
            <label className="block text-sm font-medium mb-2">Açıklama</label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={inputClass}
              rows={3}
              placeholder="Ek bilgiler..."
            />
          </div>

          {/* Fotoğraflar */}
          <div>
            <h3 className="text-lg font-medium mb-4">Fotoğraflar</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Belge Fotoğrafı</label>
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
                      <span className="text-sm">Belge mevcut</span>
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
                <label className="block text-sm font-medium mb-2">Araç Fotoğrafı</label>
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
                      <span className="text-sm">Araç fotoğrafı mevcut</span>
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