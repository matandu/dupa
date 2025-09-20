import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Plus, Bell, Trash2, Check, AlertTriangle, Calendar, Clock } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { formatDateTime } from '../utils/dateHelpers';
import { SystemNotification } from '../types';

interface RemindersProps {
  onNavigate: (page: string) => void;
}

export default function Reminders({ onNavigate }: RemindersProps) {
  const { reminders, setReminders, settings, addNotification, systemNotifications, setSystemNotifications } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(() => {
    const now = new Date();
    const { date } = formatDateTime(now);
    return {
      title: '',
      description: '',
      dueDate: date,
      type: 'payment' as 'payment' | 'invoice' | 'meeting' | 'other',
      priority: 'medium' as 'low' | 'medium' | 'high'
    };
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      addNotification({ type: 'error', message: 'Lütfen hatırlatma başlığı giriniz' });
      return;
    }

    if (!formData.description.trim()) {
      addNotification({ type: 'error', message: 'Lütfen hatırlatma açıklaması giriniz' });
      return;
    }
    
    const newReminder = {
      id: uuidv4(),
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      isCompleted: false,
      isRead: false,
      notificationSent: false
    };

    setReminders([...reminders, newReminder]);
    
    // Add system notification
    const systemNotification: SystemNotification = {
      id: uuidv4(),
      type: 'reminder',
      title: 'Yeni Hatırlatma Eklendi',
      message: `${newReminder.title} - ${newReminder.dueDate} tarihinde`,
      timestamp: Date.now(),
      isRead: false,
      priority: newReminder.priority,
      relatedId: newReminder.id
    };
    
    setSystemNotifications(prev => [systemNotification, ...prev]);
    
    const now = new Date();
    const { date } = formatDateTime(now);
    setFormData({
      title: '',
      description: '',
      dueDate: date,
      type: 'payment',
      priority: 'medium'
    });
    setShowForm(false);

    // Don't use addNotification for success messages, add to system notifications instead
    const successNotification: SystemNotification = {
      id: uuidv4(),
      type: 'system',
      title: 'İşlem Başarılı',
      message: 'Hatırlatma başarıyla eklendi!',
      timestamp: Date.now(),
      isRead: false,
      priority: 'low'
    };
    
    setSystemNotifications(prev => [successNotification, ...prev]);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Bu hatırlatmayı silmek istediğinize emin misiniz?')) {
      setReminders(reminders.filter(reminder => reminder.id !== id));
      
      // Add system notification for deletion
      const deleteNotification: SystemNotification = {
        id: uuidv4(),
        type: 'system',
        title: 'Hatırlatma Silindi',
        message: 'Hatırlatma başarıyla silindi',
        timestamp: Date.now(),
        isRead: false,
        priority: 'low'
      };
      
      setSystemNotifications(prev => [deleteNotification, ...prev]);
    }
  };

  const toggleCompleted = (id: string) => {
    const reminder = reminders.find(r => r.id === id);
    if (reminder) {
      const updatedReminder = { ...reminder, isCompleted: !reminder.isCompleted };
      setReminders(
        reminders.map(r =>
          r.id === id ? updatedReminder : r
        )
      );
      
      // Add system notification
      const statusNotification: SystemNotification = {
        id: uuidv4(),
        type: 'system',
        title: updatedReminder.isCompleted ? 'Hatırlatma Tamamlandı' : 'Hatırlatma Aktif Edildi',
        message: `${updatedReminder.title} ${updatedReminder.isCompleted ? 'tamamlandı' : 'aktif edildi'}`,
        timestamp: Date.now(),
        isRead: false,
        priority: 'low',
        relatedId: id
      };
      
      setSystemNotifications(prev => [statusNotification, ...prev]);
    }
  };

  const getDaysLeft = (dueDate: string) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getAlertColor = (daysLeft: number, priority: string) => {
    if (daysLeft < 0) return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-200';
    if (daysLeft === 0) return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-200';
    if (daysLeft <= 3 && priority === 'high') return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-200';
    if (daysLeft <= 7) return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-200';
    return 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-200';
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'payment': return 'Ödeme';
      case 'invoice': return 'Fatura';
      case 'meeting': return 'Toplantı';
      case 'other': return 'Diğer';
      default: return type;
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'low': return 'Düşük';
      case 'medium': return 'Orta';
      case 'high': return 'Yüksek';
      default: return priority;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'text-blue-600 bg-blue-100 dark:bg-blue-900 dark:text-blue-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-200';
      case 'high': return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-200';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const inputClass = `w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
    settings.theme === 'dark' 
      ? 'bg-gray-700 border-gray-600 text-white' 
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  // Separate active and completed reminders
  const activeReminders = reminders.filter(r => !r.isCompleted);
  const completedReminders = reminders.filter(r => r.isCompleted);

  // Sort active reminders by due date and priority
  const sortedActiveReminders = activeReminders.sort((a, b) => {
    const aDaysLeft = getDaysLeft(a.dueDate);
    const bDaysLeft = getDaysLeft(b.dueDate);
    
    // First sort by urgency (overdue and today first)
    if (aDaysLeft <= 0 && bDaysLeft > 0) return -1;
    if (bDaysLeft <= 0 && aDaysLeft > 0) return 1;
    
    // Then by due date
    if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    
    // Finally by priority
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  });

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => onNavigate('dashboard')}
            className={`p-2 rounded-lg ${settings.theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-3xl font-bold">Hatırlatmalar</h2>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Hatırlatma Ekle</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className={`${settings.theme === 'dark' ? 'bg-red-900' : 'bg-red-50'} rounded-lg p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 dark:text-red-400">Geciken</p>
              <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                {activeReminders.filter(r => getDaysLeft(r.dueDate) < 0).length}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </div>

        <div className={`${settings.theme === 'dark' ? 'bg-yellow-900' : 'bg-yellow-50'} rounded-lg p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600 dark:text-yellow-400">Bu Hafta</p>
              <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">
                {activeReminders.filter(r => {
                  const daysLeft = getDaysLeft(r.dueDate);
                  return daysLeft >= 0 && daysLeft <= 7;
                }).length}
              </p>
            </div>
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
        </div>

        <div className={`${settings.theme === 'dark' ? 'bg-green-900' : 'bg-green-50'} rounded-lg p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 dark:text-green-400">Tamamlanan</p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                {completedReminders.length}
              </p>
            </div>
            <Check className="w-8 h-8 text-green-600" />
          </div>
        </div>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6 mb-6`}>
          <h3 className="text-lg font-semibold mb-4">Yeni Hatırlatma Ekle</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Başlık *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className={inputClass}
                  placeholder="Hatırlatma başlığı"
                  required
                />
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
                  Tip *
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className={inputClass}
                  required
                >
                  <option value="payment">Ödeme</option>
                  <option value="invoice">Fatura</option>
                  <option value="meeting">Toplantı</option>
                  <option value="other">Diğer</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Öncelik *
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                  className={inputClass}
                  required
                >
                  <option value="low">Düşük</option>
                  <option value="medium">Orta</option>
                  <option value="high">Yüksek</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">
                  Açıklama *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={inputClass}
                  rows={3}
                  placeholder="Hatırlatma detayları"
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

      {/* Active Reminders */}
      <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6 mb-6`}>
        <h3 className="text-lg font-semibold mb-4">Aktif Hatırlatmalar ({activeReminders.length})</h3>
        <div className="space-y-4">
          {sortedActiveReminders.map((reminder) => {
            const daysLeft = getDaysLeft(reminder.dueDate);
            const alertColor = getAlertColor(daysLeft, reminder.priority);
            
            return (
              <div
                key={reminder.id}
                className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4 border-l-4 ${
                  daysLeft <= 0 ? 'border-red-500' : daysLeft <= 7 ? 'border-yellow-500' : 'border-green-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1">
                    <Bell className={`w-5 h-5 ${daysLeft <= 0 ? 'text-red-500' : daysLeft <= 7 ? 'text-yellow-500' : 'text-green-500'}`} />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold">{reminder.title}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(reminder.priority)}`}>
                          {getPriorityLabel(reminder.priority)}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          reminder.type === 'payment' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : reminder.type === 'invoice'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                            : reminder.type === 'meeting'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                        }`}>
                          {getTypeLabel(reminder.type)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {reminder.description}
                      </p>
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{reminder.dueDate}</span>
                        </div>
                        <div className={`px-2 py-1 rounded ${alertColor}`}>
                          {daysLeft < 0 
                            ? `${Math.abs(daysLeft)} gün geçti` 
                            : daysLeft === 0 
                            ? 'Bugün!' 
                            : `${daysLeft} gün kaldı`
                          }
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => toggleCompleted(reminder.id)}
                      className="text-green-600 hover:text-green-800 p-2 rounded transition-colors"
                      title="Tamamlandı olarak işaretle"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                    
                    <button
                      onClick={() => handleDelete(reminder.id)}
                      className="text-red-600 hover:text-red-800 p-2 rounded transition-colors"
                      title="Sil"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          
          {activeReminders.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Aktif hatırlatma bulunmuyor</p>
            </div>
          )}
        </div>
      </div>

      {/* Completed Reminders */}
      {completedReminders.length > 0 && (
        <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6`}>
          <h3 className="text-lg font-semibold mb-4">Tamamlanan Hatırlatmalar ({completedReminders.length})</h3>
          <div className="space-y-2">
            {completedReminders.map((reminder) => (
              <div
                key={reminder.id}
                className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-3 opacity-75`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Check className="w-4 h-4 text-green-500" />
                    <div>
                      <h4 className="font-medium line-through">{reminder.title}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{reminder.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => toggleCompleted(reminder.id)}
                      className="text-yellow-600 hover:text-yellow-800 p-1 rounded transition-colors"
                      title="Aktif yap"
                    >
                      <Clock className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => handleDelete(reminder.id)}
                      className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                      title="Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}