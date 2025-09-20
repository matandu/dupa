import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { formatDateTime } from '../utils/dateHelpers';
import { v4 as uuidv4 } from 'uuid';
import { Plus } from 'lucide-react';

export default function ExpenseEntry() {
  const { expenses, setExpenses, settings, setSettings, addNotification, systemNotifications, setSystemNotifications } = useApp();
  const [refreshKey, setRefreshKey] = useState(0);
  const [showCategoryInput, setShowCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const categoryInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState(() => {
    const now = new Date();
    const { date } = formatDateTime(now);
    return {
      type: 'truck' as 'parking' | 'truck',
      category: '',
      vehiclePlate: '',
      description: '',
      amount: 0,
      date
    };
  });

  // Force re-render when settings change
  React.useEffect(() => {
    setRefreshKey(prev => prev + 1);
  }, [settings.expenseCategories]);

  // Focus on input when it becomes visible
  React.useEffect(() => {
    if (showCategoryInput && categoryInputRef.current) {
      categoryInputRef.current.focus();
    }
  }, [showCategoryInput]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.category.trim()) {
      addNotification({ type: 'error', message: 'Lütfen gider şeklini seçiniz veya yazınız' });
      return;
    }

    if (!formData.description.trim()) {
      addNotification({ type: 'error', message: 'Lütfen açıklama giriniz' });
      return;
    }

    if (formData.amount <= 0) {
      addNotification({ type: 'error', message: 'Lütfen geçerli bir tutar giriniz' });
      return;
    }

    if (formData.type === 'truck' && !formData.vehiclePlate.trim()) {
      addNotification({ type: 'error', message: 'Çekici gideri için araç plakası gereklidir' });
      return;
    }

    // Eğer kategori mevcut değilse, otomatik olarak ekle
    const categoryExists = settings.expenseCategories.some(
      cat => cat.name.toLowerCase() === formData.category.toLowerCase() && cat.type === formData.type
    );

    if (!categoryExists) {
      const newCategory = {
        id: uuidv4(),
        name: formData.category.trim(),
        type: formData.type
      };
      
      setSettings(prev => ({
        ...prev,
        expenseCategories: [...prev.expenseCategories, newCategory]
      }));
    }
    
    const newExpense = {
      id: uuidv4(),
      ...formData,
      category: formData.category.trim(),
      vehiclePlate: formData.vehiclePlate.toUpperCase()
    };

    setExpenses([...expenses, newExpense]);
    
    // Add system notification
    const expenseNotification = {
      id: uuidv4(),
      type: 'system' as const,
      title: 'Gider Kaydı Eklendi',
      message: `${formData.category} - ${formData.amount}₺ gider kaydedildi`,
      timestamp: Date.now(),
      isRead: false,
      priority: 'low' as const,
      relatedId: newExpense.id
    };
    
    setSystemNotifications(prev => [expenseNotification, ...prev]);
    
    // Reset form
    const now = new Date();
    const { date } = formatDateTime(now);
    setFormData({
      type: 'truck',
      category: '',
      vehiclePlate: '',
      description: '',
      amount: 0,
      date
    });

  };

  const handleAddNewCategory = () => {
    if (!newCategoryName.trim()) {
      addNotification({ type: 'error', message: 'Lütfen kategori adı giriniz' });
      return;
    }

    // Kategori zaten var mı kontrol et
    const categoryExists = settings.expenseCategories.some(
      cat => cat.name.toLowerCase() === newCategoryName.toLowerCase() && cat.type === formData.type
    );

    if (categoryExists) {
      addNotification({ type: 'warning', message: 'Bu kategori zaten mevcut' });
      setFormData({ ...formData, category: newCategoryName.trim() });
      setNewCategoryName('');
      setShowCategoryInput(false);
      return;
    }

    const newCategory = {
      id: uuidv4(),
      name: newCategoryName.trim(),
      type: formData.type
    };
    
    setSettings(prev => ({
      ...prev,
      expenseCategories: [...prev.expenseCategories, newCategory]
    }));

    setFormData({ ...formData, category: newCategoryName.trim() });
    setNewCategoryName('');
    setShowCategoryInput(false);
    addNotification({ type: 'success', message: 'Yeni kategori eklendi ve seçildi' });
  };

  const handleCategoryInputKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddNewCategory();
    } else if (e.key === 'Escape') {
      setShowCategoryInput(false);
      setNewCategoryName('');
    }
  };

  const inputClass = `w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
    settings.theme === 'dark' 
      ? 'bg-gray-700 border-gray-600 text-white' 
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  // Loading state check
  if (!settings || !settings.expenseCategories) {
    return (
      <div className="text-center py-8">
        <p>Gider kategorileri yükleniyor...</p>
      </div>
    );
  }

  const availableCategories = settings.expenseCategories.filter(cat => cat.type === formData.type) || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2">
            Gider Tipi *
          </label>
          <select
            value={formData.type}
            onChange={(e) => {
              const newType = e.target.value as 'parking' | 'truck';
              setFormData({ 
                ...formData, 
                type: newType,
                category: '', // Reset category when type changes
                vehiclePlate: newType === 'parking' ? '' : formData.vehiclePlate
              });
              setShowCategoryInput(false);
              setNewCategoryName('');
            }}
            className={inputClass}
            required
          >
            <option value="truck">Çekici Gideri</option>
            <option value="parking">Otopark Gideri</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Gider Şekli *
          </label>
          
          {!showCategoryInput ? (
            <div className="space-y-2">
              {/* Dropdown for existing categories */}
              <select
                value={formData.category}
                onChange={(e) => {
                  if (e.target.value === '__new__') {
                    setShowCategoryInput(true);
                    setFormData({ ...formData, category: '' });
                  } else {
                    setFormData({ ...formData, category: e.target.value });
                  }
                }}
                className={inputClass}
                key={`category-${formData.type}-${refreshKey}`}
              >
                <option value="">Seçiniz veya yeni ekleyin</option>
                {availableCategories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
                <option value="__new__" className="font-medium text-blue-600">
                  + Yeni Kategori Ekle
                </option>
              </select>

              {/* Direct input option */}
              <div className="text-center text-sm text-gray-500">
                veya
              </div>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className={inputClass}
                placeholder="Yeni kategori adı yazın (örn: Fatura)"
                onFocus={() => setShowCategoryInput(false)}
              />
            </div>
          ) : (
            /* New category input */
            <div className="flex space-x-2">
              <input
                ref={categoryInputRef}
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={handleCategoryInputKeyPress}
                className={inputClass}
                placeholder="Yeni kategori adı (örn: Fatura)"
              />
              <button
                type="button"
                onClick={handleAddNewCategory}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg transition-colors flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Ekle</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCategoryInput(false);
                  setNewCategoryName('');
                }}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-3 rounded-lg transition-colors"
              >
                İptal
              </button>
            </div>
          )}

          {availableCategories.length === 0 && !showCategoryInput && (
            <p className="text-sm text-blue-500 mt-1">
              Bu tip için henüz kategori yok. Yukarıdaki alana yazarak yeni kategori ekleyebilirsiniz.
            </p>
          )}
        </div>

        {formData.type === 'truck' && (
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
        )}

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

        <div className={formData.type === 'truck' ? '' : 'md:col-span-2'}>
          <label className="block text-sm font-medium mb-2">
            Açıklama *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className={inputClass}
            rows={3}
            placeholder="Gider detaylarını açıklayın..."
            required
          />
        </div>

        <div className="md:col-span-2">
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
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
        >
          Gider Kaydını Ekle
        </button>
      </div>
    </form>
  );
}