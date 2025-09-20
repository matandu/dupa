import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { v4 as uuidv4 } from 'uuid';
import { Plus, AlertTriangle, Calendar, Trash2 } from 'lucide-react';

export default function MaintenanceAlerts() {
  const { maintenanceAlerts, setMaintenanceAlerts, settings } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    vehiclePlate: '',
    type: 'maintenance' as 'insurance' | 'inspection' | 'maintenance',
    dueDate: '',
    description: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newAlert = {
      id: uuidv4(),
      ...formData,
      isActive: true
    };

    setMaintenanceAlerts([...maintenanceAlerts, newAlert]);
    
    setFormData({
      vehiclePlate: '',
      type: 'maintenance',
      dueDate: '',
      description: ''
    });
    setShowForm(false);

    alert('Bakım/muayene hatırlatması eklendi!');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Bu hatırlatmayı silmek istediğinize emin misiniz?')) {
      setMaintenanceAlerts(maintenanceAlerts.filter(alert => alert.id !== id));
    }
  };

  const toggleActive = (id: string) => {
    setMaintenanceAlerts(
      maintenanceAlerts.map(alert =>
        alert.id === id ? { ...alert, isActive: !alert.isActive } : alert
      )
    );
  };

  const getDaysLeft = (dueDate: string) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getAlertColor = (daysLeft: number) => {
    if (daysLeft < 0) return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-200';
    if (daysLeft <= 3) return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-200';
    if (daysLeft <= 10) return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-200';
    return 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-200';
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'insurance': return 'Sigorta';
      case 'inspection': return 'Muayene';
      case 'maintenance': return 'Bakım';
      default: return type;
    }
  };

  const inputClass = `w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
    settings.theme === 'dark' 
      ? 'bg-gray-700 border-gray-600 text-white' 
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Periyodik Takip ve Hatırlatmalar</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Hatırlatma Ekle</span>
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'} rounded-lg p-6`}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Araç Plakası *
                </label>
                <input
                  type="text"
                  value={formData.vehiclePlate}
                  onChange={(e) => setFormData({ ...formData, vehiclePlate: e.target.value.toUpperCase() })}
                  className={inputClass}
                  placeholder="34ABC123"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Tip *
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className={inputClass}
                  required
                >
                  <option value="maintenance">Bakım</option>
                  <option value="inspection">Muayene</option>
                  <option value="insurance">Sigorta</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Son Tarih *
                </label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Açıklama *
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={inputClass}
                  placeholder="Bakım/muayene detayı"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Ekle
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Alerts List */}
      <div className="space-y-4">
        {maintenanceAlerts.map((alert) => {
          const daysLeft = getDaysLeft(alert.dueDate);
          const alertColor = getAlertColor(daysLeft);
          
          return (
            <div
              key={alert.id}
              className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow p-4 border-l-4 ${
                daysLeft <= 0 ? 'border-red-500' : daysLeft <= 10 ? 'border-yellow-500' : 'border-green-500'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <AlertTriangle className={`w-5 h-5 ${daysLeft <= 10 ? 'text-red-500' : 'text-green-500'}`} />
                  <div>
                    <h4 className="font-semibold">
                      {alert.vehiclePlate} - {getTypeLabel(alert.type)}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {alert.description}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">{alert.dueDate}</span>
                    </div>
                    <div className={`text-sm font-medium px-2 py-1 rounded ${alertColor}`}>
                      {daysLeft < 0 
                        ? `${Math.abs(daysLeft)} gün geçti` 
                        : daysLeft === 0 
                        ? 'Bugün!' 
                        : `${daysLeft} gün kaldı`
                      }
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={alert.isActive}
                        onChange={() => toggleActive(alert.id)}
                        className="rounded"
                      />
                      <span className="text-sm">Aktif</span>
                    </label>
                    
                    <button
                      onClick={() => handleDelete(alert.id)}
                      className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {maintenanceAlerts.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Henüz hatırlatma eklenmemiş</p>
        </div>
      )}
    </div>
  );
}