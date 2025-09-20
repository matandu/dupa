import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Plus, Trash2, Edit, Save, X, Users, Settings as SettingsIcon, Palette, Building, Truck, MapPin, DollarSign, Car, Eye, EyeOff } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface SettingsProps {
  onNavigate: (page: string) => void;
}

export default function Settings({ onNavigate }: SettingsProps) {
  const { settings, setSettings, currentUser, addNotification } = useApp();
  const [activeTab, setActiveTab] = useState<'general' | 'users' | 'trucks' | 'units' | 'categories' | 'vehicles'>('general');
  const [editingUser, setEditingUser] = useState<any>(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [editingTruck, setEditingTruck] = useState<any>(null);
  const [showAddTruck, setShowAddTruck] = useState(false);
  const [editingUnit, setEditingUnit] = useState<any>(null);
  const [showAddUnit, setShowAddUnit] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [editingVehicleType, setEditingVehicleType] = useState<any>(null);
  const [showAddVehicleType, setShowAddVehicleType] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '',
    password: '',
    role: 'employee' as 'admin' | 'employee',
    securityQuestion: '',
    securityAnswer: ''
  });
  const [newTruck, setNewTruck] = useState({ plate: '', name: '' });
  const [newUnit, setNewUnit] = useState({ name: '' });
  const [newCategory, setNewCategory] = useState({ name: '', type: 'truck' as 'truck' | 'parking' });
  const [newVehicleType, setNewVehicleType] = useState({
    name: '',
    dailyRate: 0,
    towingRate: 0,
    towingPerKm: 0
  });

  // Get users from localStorage
  const [users, setUsers] = React.useState<any[]>([]);
  
  React.useEffect(() => {
    const usersData = localStorage.getItem('users');
    if (usersData) {
      setUsers(JSON.parse(usersData));
    }
  }, []);

  const saveUsers = (updatedUsers: any[]) => {
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
  };

  // User Management Functions
  const handleAddUser = () => {
    if (!newUser.username.trim() || !newUser.password.trim()) {
      addNotification({ type: 'error', message: 'Kullanıcı adı ve şifre gereklidir' });
      return;
    }

    if (users.some(u => u.username.toLowerCase() === newUser.username.toLowerCase())) {
      addNotification({ type: 'error', message: 'Bu kullanıcı adı zaten kullanılıyor' });
      return;
    }

    const user = {
      id: uuidv4(),
      ...newUser,
      createdAt: new Date().toISOString(),
      lastLogin: undefined
    };

    saveUsers([...users, user]);
    setNewUser({
      username: '',
      password: '',
      role: 'employee',
      securityQuestion: '',
      securityAnswer: ''
    });
    setShowAddUser(false);
    addNotification({ type: 'success', message: 'Kullanıcı başarıyla eklendi' });
  };

  const handleDeleteUser = (userId: string) => {
    if (userId === currentUser?.id) {
      addNotification({ type: 'error', message: 'Kendi hesabınızı silemezsiniz' });
      return;
    }

    if (window.confirm('Bu kullanıcıyı silmek istediğinize emin misiniz?')) {
      saveUsers(users.filter(u => u.id !== userId));
      addNotification({ type: 'success', message: 'Kullanıcı silindi' });
    }
  };

  const handleEditUser = (user: any) => {
    setEditingUser({ ...user });
  };

  const handleSaveUser = () => {
    if (!editingUser.username.trim()) {
      addNotification({ type: 'error', message: 'Kullanıcı adı gereklidir' });
      return;
    }

    const existingUser = users.find(u => u.username.toLowerCase() === editingUser.username.toLowerCase() && u.id !== editingUser.id);
    if (existingUser) {
      addNotification({ type: 'error', message: 'Bu kullanıcı adı zaten kullanılıyor' });
      return;
    }

    const updatedUsers = users.map(u => u.id === editingUser.id ? editingUser : u);
    saveUsers(updatedUsers);
    
    // If editing current user, update current user data
    if (editingUser.id === currentUser?.id) {
      localStorage.setItem('currentUser', JSON.stringify(editingUser));
    }
    
    setEditingUser(null);
    addNotification({ type: 'success', message: 'Kullanıcı güncellendi' });
  };

  // Truck Management Functions
  const handleAddTruck = () => {
    if (!newTruck.plate.trim() || !newTruck.name.trim()) {
      addNotification({ type: 'error', message: 'Plaka ve isim gereklidir' });
      return;
    }

    const truck = {
      id: uuidv4(),
      ...newTruck,
      plate: newTruck.plate.toUpperCase()
    };

    setSettings(prev => ({
      ...prev,
      towTrucks: [...prev.towTrucks, truck]
    }));

    setNewTruck({ plate: '', name: '' });
    setShowAddTruck(false);
    addNotification({ type: 'success', message: 'Çekici başarıyla eklendi' });
  };

  const handleDeleteTruck = (truckId: string) => {
    if (window.confirm('Bu çekiciyi silmek istediğinize emin misiniz?')) {
      setSettings(prev => ({
        ...prev,
        towTrucks: prev.towTrucks.filter(t => t.id !== truckId)
      }));
      addNotification({ type: 'success', message: 'Çekici silindi' });
    }
  };

  const handleEditTruck = (truck: any) => {
    setEditingTruck({ ...truck });
  };

  const handleSaveTruck = () => {
    if (!editingTruck.plate.trim() || !editingTruck.name.trim()) {
      addNotification({ type: 'error', message: 'Plaka ve isim gereklidir' });
      return;
    }

    setSettings(prev => ({
      ...prev,
      towTrucks: prev.towTrucks.map(t => 
        t.id === editingTruck.id ? { ...editingTruck, plate: editingTruck.plate.toUpperCase() } : t
      )
    }));
    
    setEditingTruck(null);
    addNotification({ type: 'success', message: 'Çekici güncellendi' });
  };

  // Unit Management Functions
  const handleAddUnit = () => {
    if (!newUnit.name.trim()) {
      addNotification({ type: 'error', message: 'Birim adı gereklidir' });
      return;
    }

    const unit = {
      id: uuidv4(),
      ...newUnit
    };

    setSettings(prev => ({
      ...prev,
      units: [...prev.units, unit]
    }));

    setNewUnit({ name: '' });
    setShowAddUnit(false);
    addNotification({ type: 'success', message: 'Birim başarıyla eklendi' });
  };

  const handleDeleteUnit = (unitId: string) => {
    if (window.confirm('Bu birimi silmek istediğinize emin misiniz?')) {
      setSettings(prev => ({
        ...prev,
        units: prev.units.filter(u => u.id !== unitId)
      }));
      addNotification({ type: 'success', message: 'Birim silindi' });
    }
  };

  const handleEditUnit = (unit: any) => {
    setEditingUnit({ ...unit });
  };

  const handleSaveUnit = () => {
    if (!editingUnit.name.trim()) {
      addNotification({ type: 'error', message: 'Birim adı gereklidir' });
      return;
    }

    setSettings(prev => ({
      ...prev,
      units: prev.units.map(u => 
        u.id === editingUnit.id ? editingUnit : u
      )
    }));
    
    setEditingUnit(null);
    addNotification({ type: 'success', message: 'Birim güncellendi' });
  };

  // Category Management Functions
  const handleAddCategory = () => {
    if (!newCategory.name.trim()) {
      addNotification({ type: 'error', message: 'Kategori adı gereklidir' });
      return;
    }

    const category = {
      id: uuidv4(),
      ...newCategory
    };

    setSettings(prev => ({
      ...prev,
      expenseCategories: [...prev.expenseCategories, category]
    }));

    setNewCategory({ name: '', type: 'truck' });
    setShowAddCategory(false);
    addNotification({ type: 'success', message: 'Kategori başarıyla eklendi' });
  };

  const handleDeleteCategory = (categoryId: string) => {
    if (window.confirm('Bu kategoriyi silmek istediğinize emin misiniz?')) {
      setSettings(prev => ({
        ...prev,
        expenseCategories: prev.expenseCategories.filter(c => c.id !== categoryId)
      }));
      addNotification({ type: 'success', message: 'Kategori silindi' });
    }
  };

  const handleEditCategory = (category: any) => {
    setEditingCategory({ ...category });
  };

  const handleSaveCategory = () => {
    if (!editingCategory.name.trim()) {
      addNotification({ type: 'error', message: 'Kategori adı gereklidir' });
      return;
    }

    setSettings(prev => ({
      ...prev,
      expenseCategories: prev.expenseCategories.map(c => 
        c.id === editingCategory.id ? editingCategory : c
      )
    }));
    
    setEditingCategory(null);
    addNotification({ type: 'success', message: 'Kategori güncellendi' });
  };

  // Vehicle Type Management Functions
  const handleAddVehicleType = () => {
    if (!newVehicleType.name.trim()) {
      addNotification({ type: 'error', message: 'Araç türü adı gereklidir' });
      return;
    }

    const vehicleType = {
      id: uuidv4(),
      ...newVehicleType
    };

    setSettings(prev => ({
      ...prev,
      vehicleTypes: [...prev.vehicleTypes, vehicleType]
    }));

    setNewVehicleType({
      name: '',
      dailyRate: 0,
      towingRate: 0,
      towingPerKm: 0
    });
    setShowAddVehicleType(false);
    addNotification({ type: 'success', message: 'Araç türü başarıyla eklendi' });
  };

  const handleDeleteVehicleType = (vehicleTypeId: string) => {
    if (window.confirm('Bu araç türünü silmek istediğinize emin misiniz?')) {
      setSettings(prev => ({
        ...prev,
        vehicleTypes: prev.vehicleTypes.filter(v => v.id !== vehicleTypeId)
      }));
      addNotification({ type: 'success', message: 'Araç türü silindi' });
    }
  };

  const handleEditVehicleType = (vehicleType: any) => {
    setEditingVehicleType({ ...vehicleType });
  };

  const handleSaveVehicleType = () => {
    if (!editingVehicleType.name.trim()) {
      addNotification({ type: 'error', message: 'Araç türü adı gereklidir' });
      return;
    }

    setSettings(prev => ({
      ...prev,
      vehicleTypes: prev.vehicleTypes.map(v => 
        v.id === editingVehicleType.id ? editingVehicleType : v
      )
    }));
    
    setEditingVehicleType(null);
    addNotification({ type: 'success', message: 'Araç türü güncellendi' });
  };

  const inputClass = `w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
    settings.theme === 'dark' 
      ? 'bg-gray-700 border-gray-600 text-white' 
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  const tabs = [
    { id: 'general', label: 'Genel Ayarlar', icon: SettingsIcon },
    { id: 'users', label: 'Kullanıcı Yönetimi', icon: Users },
    { id: 'trucks', label: 'Çekici Yönetimi', icon: Truck },
    { id: 'units', label: 'Birim Yönetimi', icon: MapPin },
    { id: 'categories', label: 'Gider Kategorileri', icon: DollarSign },
    { id: 'vehicles', label: 'Araç Türleri', icon: Car }
  ];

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
          <h2 className="text-3xl font-bold">Sistem Ayarları</h2>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-2 mb-6 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : settings.theme === 'dark'
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6`}>
        {activeTab === 'general' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Genel Ayarlar</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Şirket Adı</label>
                <input
                  type="text"
                  value={settings.companyName}
                  onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Tema</label>
                <select
                  value={settings.theme}
                  onChange={(e) => setSettings({ ...settings, theme: e.target.value as 'light' | 'dark' })}
                  className={inputClass}
                >
                  <option value="light">Açık Tema</option>
                  <option value="dark">Koyu Tema</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">KDV Oranı (%)</label>
                <input
                  type="number"
                  value={settings.vatRate || 18}
                  onChange={(e) => setSettings({ ...settings, vatRate: parseFloat(e.target.value) || 18 })}
                  className={inputClass}
                  min="0"
                  max="100"
                  step="0.01"
                />
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="hideAmounts"
                  checked={settings.hideAmounts}
                  onChange={(e) => setSettings({ ...settings, hideAmounts: e.target.checked })}
                  className="rounded"
                />
                <label htmlFor="hideAmounts" className="text-sm font-medium">
                  Tutarları Gizle (Güvenlik için)
                </label>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Kullanıcı Yönetimi</h3>
              <button
                onClick={() => setShowAddUser(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Kullanıcı</span>
              </button>
            </div>

            {/* Add User Modal */}
            {showAddUser && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-md w-full`}>
                  <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold">Yeni Kullanıcı Ekle</h3>
                    <button onClick={() => setShowAddUser(false)}>
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Kullanıcı Adı *</label>
                      <input
                        type="text"
                        value={newUser.username}
                        onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                        className={inputClass}
                        placeholder="Kullanıcı adı"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Şifre *</label>
                      <input
                        type="password"
                        value={newUser.password}
                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                        className={inputClass}
                        placeholder="Şifre"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Yetki *</label>
                      <select
                        value={newUser.role}
                        onChange={(e) => setNewUser({ ...newUser, role: e.target.value as 'admin' | 'employee' })}
                        className={inputClass}
                      >
                        <option value="employee">Çalışan</option>
                        <option value="admin">Yönetici</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Güvenlik Sorusu</label>
                      <input
                        type="text"
                        value={newUser.securityQuestion}
                        onChange={(e) => setNewUser({ ...newUser, securityQuestion: e.target.value })}
                        className={inputClass}
                        placeholder="En sevdiğiniz renk nedir?"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Güvenlik Cevabı</label>
                      <input
                        type="text"
                        value={newUser.securityAnswer}
                        onChange={(e) => setNewUser({ ...newUser, securityAnswer: e.target.value })}
                        className={inputClass}
                        placeholder="mavi"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-4 p-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => setShowAddUser(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      İptal
                    </button>
                    <button
                      onClick={handleAddUser}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                    >
                      Ekle
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Users List */}
            <div className="overflow-x-auto">
              <table className={`w-full ${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg`}>
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-600">
                    <th className="px-4 py-3 text-left text-sm font-medium">Kullanıcı Adı</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Yetki</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Son Giriş</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-gray-200 dark:border-gray-600">
                      <td className="px-4 py-3">
                        {editingUser?.id === user.id ? (
                          <input
                            type="text"
                            value={editingUser.username}
                            onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })}
                            className={inputClass}
                          />
                        ) : (
                          <span className="font-medium">{user.username}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {editingUser?.id === user.id ? (
                          <select
                            value={editingUser.role}
                            onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                            className={inputClass}
                          >
                            <option value="employee">Çalışan</option>
                            <option value="admin">Yönetici</option>
                          </select>
                        ) : (
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            user.role === 'admin' 
                              ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          }`}>
                            {user.role === 'admin' ? 'Yönetici' : 'Çalışan'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {user.lastLogin ? new Date(user.lastLogin).toLocaleString('tr-TR') : 'Hiç giriş yapmadı'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex space-x-2">
                          {editingUser?.id === user.id ? (
                            <>
                              <button
                                onClick={handleSaveUser}
                                className="text-green-600 hover:text-green-800 p-1 rounded transition-colors"
                              >
                                <Save className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setEditingUser(null)}
                                className="text-gray-600 hover:text-gray-800 p-1 rounded transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => handleEditUser(user)}
                                className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              {user.id !== currentUser?.id && (
                                <button
                                  onClick={() => handleDeleteUser(user.id)}
                                  className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'trucks' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Çekici Yönetimi</h3>
              <button
                onClick={() => setShowAddTruck(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Çekici</span>
              </button>
            </div>

            {/* Add Truck Modal */}
            {showAddTruck && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-md w-full`}>
                  <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold">Yeni Çekici Ekle</h3>
                    <button onClick={() => setShowAddTruck(false)}>
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Plaka *</label>
                      <input
                        type="text"
                        value={newTruck.plate}
                        onChange={(e) => setNewTruck({ ...newTruck, plate: e.target.value.toUpperCase() })}
                        className={inputClass}
                        placeholder="34ABC123"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">İsim *</label>
                      <input
                        type="text"
                        value={newTruck.name}
                        onChange={(e) => setNewTruck({ ...newTruck, name: e.target.value })}
                        className={inputClass}
                        placeholder="Çekici 1"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-4 p-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => setShowAddTruck(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      İptal
                    </button>
                    <button
                      onClick={handleAddTruck}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                    >
                      Ekle
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Trucks List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {settings.towTrucks.map((truck) => (
                <div key={truck.id} className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4`}>
                  <div className="flex items-center justify-between">
                    <div>
                      {editingTruck?.id === truck.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editingTruck.plate}
                            onChange={(e) => setEditingTruck({ ...editingTruck, plate: e.target.value.toUpperCase() })}
                            className={inputClass}
                            placeholder="Plaka"
                          />
                          <input
                            type="text"
                            value={editingTruck.name}
                            onChange={(e) => setEditingTruck({ ...editingTruck, name: e.target.value })}
                            className={inputClass}
                            placeholder="İsim"
                          />
                        </div>
                      ) : (
                        <>
                          <h4 className="font-semibold">{truck.plate}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{truck.name}</p>
                        </>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      {editingTruck?.id === truck.id ? (
                        <>
                          <button
                            onClick={handleSaveTruck}
                            className="text-green-600 hover:text-green-800 p-1 rounded transition-colors"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingTruck(null)}
                            className="text-gray-600 hover:text-gray-800 p-1 rounded transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleEditTruck(truck)}
                            className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteTruck(truck.id)}
                            className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'units' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Birim Yönetimi</h3>
              <button
                onClick={() => setShowAddUnit(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Birim</span>
              </button>
            </div>

            {/* Add Unit Modal */}
            {showAddUnit && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-md w-full`}>
                  <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold">Yeni Birim Ekle</h3>
                    <button onClick={() => setShowAddUnit(false)}>
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Birim Adı *</label>
                      <input
                        type="text"
                        value={newUnit.name}
                        onChange={(e) => setNewUnit({ ...newUnit, name: e.target.value })}
                        className={inputClass}
                        placeholder="Trafik Polisi"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-4 p-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => setShowAddUnit(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      İptal
                    </button>
                    <button
                      onClick={handleAddUnit}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                    >
                      Ekle
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Units List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {settings.units.map((unit) => (
                <div key={unit.id} className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4`}>
                  <div className="flex items-center justify-between">
                    <div>
                      {editingUnit?.id === unit.id ? (
                        <input
                          type="text"
                          value={editingUnit.name}
                          onChange={(e) => setEditingUnit({ ...editingUnit, name: e.target.value })}
                          className={inputClass}
                          placeholder="Birim adı"
                        />
                      ) : (
                        <h4 className="font-semibold">{unit.name}</h4>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      {editingUnit?.id === unit.id ? (
                        <>
                          <button
                            onClick={handleSaveUnit}
                            className="text-green-600 hover:text-green-800 p-1 rounded transition-colors"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingUnit(null)}
                            className="text-gray-600 hover:text-gray-800 p-1 rounded transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleEditUnit(unit)}
                            className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteUnit(unit.id)}
                            className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Gider Kategorileri</h3>
              <button
                onClick={() => setShowAddCategory(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Kategori</span>
              </button>
            </div>

            {/* Add Category Modal */}
            {showAddCategory && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-md w-full`}>
                  <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold">Yeni Kategori Ekle</h3>
                    <button onClick={() => setShowAddCategory(false)}>
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Kategori Adı *</label>
                      <input
                        type="text"
                        value={newCategory.name}
                        onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                        className={inputClass}
                        placeholder="Mazot"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Tip *</label>
                      <select
                        value={newCategory.type}
                        onChange={(e) => setNewCategory({ ...newCategory, type: e.target.value as 'truck' | 'parking' })}
                        className={inputClass}
                      >
                        <option value="truck">Çekici Gideri</option>
                        <option value="parking">Otopark Gideri</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-4 p-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => setShowAddCategory(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      İptal
                    </button>
                    <button
                      onClick={handleAddCategory}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                    >
                      Ekle
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Categories List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {settings.expenseCategories.map((category) => (
                <div key={category.id} className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4`}>
                  <div className="flex items-center justify-between">
                    <div>
                      {editingCategory?.id === category.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editingCategory.name}
                            onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                            className={inputClass}
                            placeholder="Kategori adı"
                          />
                          <select
                            value={editingCategory.type}
                            onChange={(e) => setEditingCategory({ ...editingCategory, type: e.target.value })}
                            className={inputClass}
                          >
                            <option value="truck">Çekici Gideri</option>
                            <option value="parking">Otopark Gideri</option>
                          </select>
                        </div>
                      ) : (
                        <>
                          <h4 className="font-semibold">{category.name}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {category.type === 'truck' ? 'Çekici Gideri' : 'Otopark Gideri'}
                          </p>
                        </>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      {editingCategory?.id === category.id ? (
                        <>
                          <button
                            onClick={handleSaveCategory}
                            className="text-green-600 hover:text-green-800 p-1 rounded transition-colors"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingCategory(null)}
                            className="text-gray-600 hover:text-gray-800 p-1 rounded transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleEditCategory(category)}
                            className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(category.id)}
                            className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'vehicles' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Araç Türleri</h3>
              <button
                onClick={() => setShowAddVehicleType(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Araç Türü</span>
              </button>
            </div>

            {/* Add Vehicle Type Modal */}
            {showAddVehicleType && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-md w-full`}>
                  <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold">Yeni Araç Türü Ekle</h3>
                    <button onClick={() => setShowAddVehicleType(false)}>
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Araç Türü Adı *</label>
                      <input
                        type="text"
                        value={newVehicleType.name}
                        onChange={(e) => setNewVehicleType({ ...newVehicleType, name: e.target.value })}
                        className={inputClass}
                        placeholder="Otomobil"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Günlük Ücret (₺) *</label>
                      <input
                        type="number"
                        value={newVehicleType.dailyRate}
                        onChange={(e) => setNewVehicleType({ ...newVehicleType, dailyRate: parseFloat(e.target.value) || 0 })}
                        className={inputClass}
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Çekici Açılış Ücreti (₺) *</label>
                      <input
                        type="number"
                        value={newVehicleType.towingRate}
                        onChange={(e) => setNewVehicleType({ ...newVehicleType, towingRate: parseFloat(e.target.value) || 0 })}
                        className={inputClass}
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">KM Başına Ücret (₺) *</label>
                      <input
                        type="number"
                        value={newVehicleType.towingPerKm}
                        onChange={(e) => setNewVehicleType({ ...newVehicleType, towingPerKm: parseFloat(e.target.value) || 0 })}
                        className={inputClass}
                        min="0"
                        step="0.01"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-4 p-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => setShowAddVehicleType(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      İptal
                    </button>
                    <button
                      onClick={handleAddVehicleType}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                    >
                      Ekle
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Vehicle Types List */}
            <div className="grid grid-cols-1 gap-4">
              {settings.vehicleTypes.map((vehicleType) => (
                <div key={vehicleType.id} className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4`}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      {editingVehicleType?.id === vehicleType.id ? (
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <input
                            type="text"
                            value={editingVehicleType.name}
                            onChange={(e) => setEditingVehicleType({ ...editingVehicleType, name: e.target.value })}
                            className={inputClass}
                            placeholder="Araç türü adı"
                          />
                          <input
                            type="number"
                            value={editingVehicleType.dailyRate}
                            onChange={(e) => setEditingVehicleType({ ...editingVehicleType, dailyRate: parseFloat(e.target.value) || 0 })}
                            className={inputClass}
                            placeholder="Günlük ücret"
                            min="0"
                            step="0.01"
                          />
                          <input
                            type="number"
                            value={editingVehicleType.towingRate}
                            onChange={(e) => setEditingVehicleType({ ...editingVehicleType, towingRate: parseFloat(e.target.value) || 0 })}
                            className={inputClass}
                            placeholder="Çekici ücreti"
                            min="0"
                            step="0.01"
                          />
                          <input
                            type="number"
                            value={editingVehicleType.towingPerKm}
                            onChange={(e) => setEditingVehicleType({ ...editingVehicleType, towingPerKm: parseFloat(e.target.value) || 0 })}
                            className={inputClass}
                            placeholder="KM ücreti"
                            min="0"
                            step="0.01"
                          />
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div>
                            <h4 className="font-semibold">{vehicleType.name}</h4>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Günlük</p>
                            <p className="font-medium">{vehicleType.dailyRate}₺</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Çekici</p>
                            <p className="font-medium">{vehicleType.towingRate}₺</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">KM Başına</p>
                            <p className="font-medium">{vehicleType.towingPerKm}₺</p>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex space-x-2 ml-4">
                      {editingVehicleType?.id === vehicleType.id ? (
                        <>
                          <button
                            onClick={handleSaveVehicleType}
                            className="text-green-600 hover:text-green-800 p-1 rounded transition-colors"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingVehicleType(null)}
                            className="text-gray-600 hover:text-gray-800 p-1 rounded transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleEditVehicleType(vehicleType)}
                            className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteVehicleType(vehicleType.id)}
                            className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}