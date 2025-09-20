import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Expense } from '../types';
import { X, Save, Plus } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface ExpenseEditModalProps {
  expense: Expense;
  onClose: () => void;
  onSave: (updatedExpense: Expense) => void;
}

export default function ExpenseEditModal({ expense, onClose, onSave }: ExpenseEditModalProps) {
  const { settings, setSettings, addNotification } = useApp();
  const [formData, setFormData] = useState<Expense>({ ...expense });
  const [showCategoryInput, setShowCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const categoryInputRef = useRef<HTMLInputElement>(null);

  // Focus on input when it becomes visible
  React.useEffect(() => {
    if (showCategoryInput && categoryInputRef.current) {
      categoryInputRef.current.focus();
    }
  }, [showCategoryInput]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Eğer kategori mevcut değilse, otomatik olarak ekle
    if (formData.category && formData.category.trim()) {
      const categoryExists = settings.expenseCategories.some(
        cat => cat.name.toLowerCase() === formData.category!.toLowerCase() && cat.type === formData.type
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
    }
    
    onSave({
      ...formData,
      category: formData.category?.trim() || ''
    });
    onClose();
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

  const availableCategories = settings.expenseCategories.filter(cat => cat.type === formData.type) || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold">Gider Kaydını Düzenle</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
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
                    value={formData.category || ''}
                    onChange={(e) => {
                      if (e.target.value === '__new__') {
                        setShowCategoryInput(true);
                        setFormData({ ...formData, category: '' });
                      } else {
                        setFormData({ ...formData, category: e.target.value });
                      }
                    }}
                    className={inputClass}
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
                    value={formData.category || ''}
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
            </div>

            {formData.type === 'truck' && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Araç Plakası *
                </label>
                <input
                  type="text"
                  value={formData.vehiclePlate || ''}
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