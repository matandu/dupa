import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Calculator as CalculatorIcon, Search, Plus, Minus, X, Divide, Equal, Delete } from 'lucide-react';

interface CalculatorProps {
  onNavigate: (page: string) => void;
}

export default function Calculator({ onNavigate }: CalculatorProps) {
  const { settings, vehicleEntries, addNotification } = useApp();
  const [activeTab, setActiveTab] = useState<'fee' | 'basic'>('fee');
  const [isMobile, setIsMobile] = useState(false);
  const [formData, setFormData] = useState({
    plate: '',
    vehicleType: '',
    dailyRate: 0,
    towingRate: 0,
    towingPerKm: 0,
    distance: 0,
    extraFee: 0,
    discount: 0,
    daysParked: 0,
    entryDate: '',
    useDatabase: false
  });

  const [vehicleInfo, setVehicleInfo] = useState<any>(null);
  const [calculation, setCalculation] = useState({
    parkingFee: 0,
    towingFee: 0,
    distanceFee: 0,
    subtotal: 0,
    total: 0
  });

  // Basic Calculator State
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  // Initialize form data with first vehicle type
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (settings.vehicleTypes && settings.vehicleTypes.length > 0 && !formData.vehicleType) {
      const firstType = settings.vehicleTypes[0];
      setFormData(prev => ({
        ...prev,
        vehicleType: firstType.id,
        dailyRate: firstType.dailyRate,
        towingRate: firstType.towingRate,
        towingPerKm: firstType.towingPerKm
      }));
    }
  }, [settings.vehicleTypes]);

  useEffect(() => {
    if (settings.vehicleTypes && settings.vehicleTypes.length > 0) {
      const selectedType = settings.vehicleTypes.find(type => type.id === formData.vehicleType);
      if (selectedType) {
        setFormData(prev => ({
          ...prev,
          dailyRate: selectedType.dailyRate,
          towingRate: selectedType.towingRate,
          towingPerKm: selectedType.towingPerKm
        }));
      }
    }
  }, [formData.vehicleType, settings.vehicleTypes]);

  useEffect(() => {
    calculateFees();
  }, [formData]);

  const searchVehicle = () => {
    if (!formData.plate) {
      addNotification({ type: 'warning', message: 'Lütfen plaka giriniz' });
      return;
    }

    const vehicle = vehicleEntries.find(v => 
      v.plate.toLowerCase() === formData.plate.toLowerCase() && v.status === 'parked'
    );

    if (vehicle) {
      const now = new Date();
      const entryDateTime = new Date(`${vehicle.date}T${vehicle.time}`);
      const diffTime = Math.abs(now.getTime() - entryDateTime.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      setVehicleInfo(vehicle);
      setFormData(prev => ({
        ...prev,
        daysParked: diffDays,
        entryDate: vehicle.date,
        useDatabase: true
      }));
      addNotification({ type: 'success', message: 'Araç bilgileri bulundu!' });
    } else {
      setVehicleInfo(null);
      setFormData(prev => ({ ...prev, useDatabase: false }));
      addNotification({ type: 'warning', message: 'Araç otoparkta bulunamadı' });
    }
  };

  const calculateFees = () => {
    const parkingFee = formData.daysParked * formData.dailyRate;
    const towingFee = formData.towingRate;
    const distanceFee = formData.distance * formData.towingPerKm;
    const subtotal = parkingFee + towingFee + distanceFee + formData.extraFee;
    const total = subtotal - formData.discount;

    setCalculation({
      parkingFee,
      towingFee,
      distanceFee,
      subtotal,
      total: Math.max(0, total)
    });
  };

  // Basic Calculator Functions
  const inputNumber = (num: string) => {
    if (waitingForOperand) {
      setDisplay(num);
      setWaitingForOperand(false);
    } else {
      // Prevent multiple decimal points
      if (num === '.' && display.includes('.')) {
        return;
      }
      setDisplay(display === '0' ? num : display + num);
    }
  };

  const inputOperation = (nextOperation: string) => {
    const inputValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(inputValue);
    } else if (operation) {
      const currentValue = previousValue || 0;
      const newValue = calculate(currentValue, inputValue, operation);

      setDisplay(String(newValue));
      setPreviousValue(newValue);
    }

    setWaitingForOperand(true);
    setOperation(nextOperation);
  };

  const calculate = (firstValue: number, secondValue: number, operation: string) => {
    switch (operation) {
      case '+':
        return firstValue + secondValue;
      case '-':
        return firstValue - secondValue;
      case '*':
        return firstValue * secondValue;
      case '/':
        return firstValue / secondValue;
      case '=':
        return secondValue;
      default:
        return secondValue;
    }
  };

  const performCalculation = () => {
    const inputValue = parseFloat(display);

    if (previousValue !== null && operation) {
      const newValue = calculate(previousValue, inputValue, operation);
      
      // Check if result is NaN or invalid
      if (isNaN(newValue) || !isFinite(newValue)) {
        setDisplay('0');
        addNotification({ type: 'error', message: 'Geçersiz hesaplama' });
      } else {
        setDisplay(String(newValue));
      }
      
      setPreviousValue(null);
      setOperation(null);
      setWaitingForOperand(true);
    }
  };

  const clearCalculator = () => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  };

  const addVAT = () => {
    const value = parseFloat(display);
    
    // Check if value is valid
    if (isNaN(value) || !isFinite(value)) {
      addNotification({ type: 'error', message: 'Geçersiz sayı' });
      return;
    }
    
    const withVAT = value * (1 + (settings.vatRate || 18) / 100);
    if (isNaN(withVAT) || !isFinite(withVAT)) {
      addNotification({ type: 'error', message: 'KDV hesaplama hatası' });
      return;
    }
    
    setDisplay(withVAT.toFixed(2));
  };

  const removeVAT = () => {
    const value = parseFloat(display);
    
    // Check if value is valid
    if (isNaN(value) || !isFinite(value)) {
      addNotification({ type: 'error', message: 'Geçersiz sayı' });
      return;
    }
    
    const withoutVAT = value / (1 + (settings.vatRate || 18) / 100);
    if (isNaN(withoutVAT) || !isFinite(withoutVAT)) {
      addNotification({ type: 'error', message: 'KDV hesaplama hatası' });
      return;
    }
    
    setDisplay(withoutVAT.toFixed(2));
  };

  const inputClass = `w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
    settings.theme === 'dark' 
      ? 'bg-gray-700 border-gray-600 text-white' 
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  // Loading state check
  if (!settings || !settings.vehicleTypes || settings.vehicleTypes.length === 0) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => onNavigate('dashboard')}
              className={`p-2 rounded-lg ${settings?.theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-3xl font-bold">Hesaplama Aracı</h2>
          </div>
        </div>
        <div className="text-center py-8">
          <p>Araç türleri yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto mobile-container">
      <div className={`flex items-center ${isMobile ? 'flex-col space-y-4' : 'justify-between'} mb-6`}>
        <div className="flex items-center space-x-4">
          {/* Tab Toggle */}
          <div className={`flex ${isMobile ? 'flex-col space-y-2 w-full' : 'space-x-2'}`}>
            <button
              onClick={() => setActiveTab('fee')}
              className={`${isMobile ? 'px-3 py-3 text-sm w-full' : 'px-4 py-2'} rounded-lg font-medium transition-colors touch-target ${
                activeTab === 'fee'
                  ? 'bg-blue-600 text-white'
                  : settings.theme === 'dark'
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Ücret Hesaplama
            </button>
            <button
              onClick={() => setActiveTab('basic')}
              className={`${isMobile ? 'px-3 py-3 text-sm w-full' : 'px-4 py-2'} rounded-lg font-medium transition-colors touch-target ${
                activeTab === 'basic'
                  ? 'bg-blue-600 text-white'
                  : settings.theme === 'dark'
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Hesap Makinesi
            </button>
          </div>

          <button
            onClick={() => onNavigate('dashboard')}
            className={`p-2 rounded-lg ${settings.theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors touch-target`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className={`${isMobile ? 'text-xl' : 'text-3xl'} font-bold`}>Hesaplama Aracı</h2>
        </div>
      </div>

      {activeTab === 'fee' ? (
        <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-1 lg:grid-cols-2 gap-8'}`}>
        {/* Input Form */}
        <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg ${isMobile ? 'p-4' : 'p-6'}`}>
          <div className="flex items-center space-x-2 mb-6">
            <CalculatorIcon className="w-5 h-5" />
            <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold`}>Ücret Hesaplama</h3>
          </div>

          <div className="space-y-6">
            {/* Vehicle Search */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
                Plaka (Opsiyonel)
              </label>
              <div className={`flex ${isMobile ? 'flex-col space-y-2' : 'space-x-2'}`}>
                <input
                  type="text"
                  value={formData.plate}
                  onChange={(e) => setFormData({ ...formData, plate: e.target.value.toUpperCase() })}
                  className={inputClass}
                  placeholder="34ABC123"
                />
                <button
                  onClick={searchVehicle}
                  className={`bg-blue-600 hover:bg-blue-700 text-white ${isMobile ? 'px-4 py-3 w-full text-sm' : 'px-4 py-3'} rounded-lg transition-colors flex items-center justify-center space-x-2 touch-target`}
                >
                  <Search className="w-4 h-4" />
                  <span>Ara</span>
                </button>
              </div>
            </div>

            {/* Vehicle Info Display */}
            {vehicleInfo && (
              <div className={`${settings.theme === 'dark' ? 'bg-green-900' : 'bg-green-50'} rounded-lg p-4`}>
                <h4 className="font-semibold text-green-700 dark:text-green-300 mb-2">Araç Bilgileri</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-green-600 dark:text-green-400">Plaka:</span>
                    <span className="ml-2 font-medium">{vehicleInfo.plate}</span>
                  </div>
                  <div>
                    <span className="text-green-600 dark:text-green-400">Giriş Tarihi:</span>
                    <span className="ml-2 font-medium">{vehicleInfo.date}</span>
                  </div>
                  <div>
                    <span className="text-green-600 dark:text-green-400">Giriş Saati:</span>
                    <span className="ml-2 font-medium">{vehicleInfo.time}</span>
                  </div>
                  <div>
                    <span className="text-green-600 dark:text-green-400">Otoparkta Geçen Gün:</span>
                    <span className="ml-2 font-medium">{formData.daysParked} gün</span>
                  </div>
                </div>
              </div>
            )}

            {/* Vehicle Type */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
                Araç Türü *
              </label>
              <select
                value={formData.vehicleType}
                onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                className={inputClass}
                required
              >
                <option value="">Araç türü seçin</option>
                {settings.vehicleTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Rates */}
            <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-1 md:grid-cols-3 gap-4'}`}>
              <div>
                <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
                  Günlük Ücret (₺)
                </label>
                <input
                  type="number"
                  value={formData.dailyRate}
                  onChange={(e) => setFormData({ ...formData, dailyRate: parseFloat(e.target.value) || 0 })}
                  className={inputClass}
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
                  Çekici Açılış (₺)
                </label>
                <input
                  type="number"
                  value={formData.towingRate}
                  onChange={(e) => setFormData({ ...formData, towingRate: parseFloat(e.target.value) || 0 })}
                  className={inputClass}
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
                  KM Başına Ücret (₺)
                </label>
                <input
                  type="number"
                  value={formData.towingPerKm}
                  onChange={(e) => setFormData({ ...formData, towingPerKm: parseFloat(e.target.value) || 0 })}
                  className={inputClass}
                  min="0"
                  step="0.01"
                />
              </div>
            </div>

            {/* Days and Distance */}
            <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-1 md:grid-cols-2 gap-4'}`}>
              <div>
                <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
                  Otoparkta Geçen Gün Sayısı
                </label>
                <input
                  type="number"
                  value={formData.daysParked}
                  onChange={(e) => setFormData({ ...formData, daysParked: parseInt(e.target.value) || 0 })}
                  className={inputClass}
                  min="0"
                  disabled={formData.useDatabase}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
                  Mesafe (KM) - Opsiyonel
                </label>
                <input
                  type="number"
                  value={formData.distance}
                  onChange={(e) => setFormData({ ...formData, distance: parseFloat(e.target.value) || 0 })}
                  className={inputClass}
                  min="0"
                  step="0.1"
                />
              </div>
            </div>

            {/* Extra Fee and Discount */}
            <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-1 md:grid-cols-2 gap-4'}`}>
              <div>
                <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
                  Ek Ücret (₺)
                </label>
                <input
                  type="number"
                  value={formData.extraFee}
                  onChange={(e) => setFormData({ ...formData, extraFee: parseFloat(e.target.value) || 0 })}
                  className={inputClass}
                  step="0.01"
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>
                  İndirim (₺)
                </label>
                <input
                  type="number"
                  value={formData.discount}
                  onChange={(e) => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })}
                  className={inputClass}
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Calculation Results */}
        <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg ${isMobile ? 'p-4' : 'p-6'}`}>
          <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold mb-6`}>Hesaplama Sonucu</h3>

          <div className="space-y-4">
            {/* Breakdown */}
            <div className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4`}>
              <h4 className={`font-medium mb-3 ${isMobile ? 'text-sm' : ''}`}>Ücret Detayları</h4>
              <div className={`space-y-2 ${isMobile ? 'text-sm' : ''}`}>
                <div className="flex justify-between">
                  <span>Otopark Ücreti ({formData.daysParked} gün × {formData.dailyRate}₺):</span>
                  <span className="font-medium">{(calculation.parkingFee ?? 0).toFixed(2)}₺</span>
                </div>
                <div className="flex justify-between">
                  <span>Çekici Açılış Ücreti:</span>
                  <span className="font-medium">{(calculation.towingFee ?? 0).toFixed(2)}₺</span>
                </div>
                {formData.distance > 0 && (
                  <div className="flex justify-between">
                    <span>Mesafe Ücreti ({formData.distance} km × {formData.towingPerKm}₺):</span>
                    <span className="font-medium">{(calculation.distanceFee ?? 0).toFixed(2)}₺</span>
                  </div>
                )}
                {formData.extraFee > 0 && (
                  <div className="flex justify-between">
                    <span>Ek Ücret:</span>
                    <span className="font-medium text-orange-600">+{(formData.extraFee ?? 0).toFixed(2)}₺</span>
                  </div>
                )}
                {formData.discount > 0 && (
                  <div className="flex justify-between">
                    <span>İndirim:</span>
                    <span className="font-medium text-green-600">-{(formData.discount ?? 0).toFixed(2)}₺</span>
                  </div>
                )}
              </div>
            </div>

            {/* Subtotal */}
            <div className={`flex justify-between ${isMobile ? 'text-base' : 'text-lg'} font-medium border-t pt-4`}>
              <span>Ara Toplam:</span>
              <span>{(calculation.subtotal ?? 0).toFixed(2)}₺</span>
            </div>

            {/* Total */}
            <div className={`${settings.theme === 'dark' ? 'bg-blue-900' : 'bg-blue-50'} rounded-lg p-4`}>
              <div className="flex justify-between items-center">
                <span className={`${isMobile ? 'text-lg' : 'text-xl'} font-bold text-blue-700 dark:text-blue-300`}>Toplam Ücret:</span>
                <span className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold text-blue-700 dark:text-blue-300`}>
                  {(calculation.total ?? 0).toFixed(2)}₺
                </span>
              </div>
            </div>

            {/* Summary Info */}
            <div className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4 text-sm`}>
              <h4 className={`font-medium mb-2 ${isMobile ? 'text-xs' : ''}`}>Özet Bilgiler</h4>
              <div className="space-y-1 text-gray-600 dark:text-gray-400">
                <p>• Araç Türü: {settings.vehicleTypes.find(t => t.id === formData.vehicleType)?.name || 'Seçilmedi'}</p>
                <p>• Otopark Süresi: {formData.daysParked} gün</p>
                {formData.distance > 0 && <p>• Çekici Mesafesi: {formData.distance} km</p>}
                {formData.plate && <p>• Plaka: {formData.plate}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
      ) : (
        /* Basic Calculator */
        <div className={`${isMobile ? 'w-full' : 'max-w-md'} mx-auto`}>
          <div className={`${settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg ${isMobile ? 'p-4' : 'p-6'}`}>
            <div className="flex items-center space-x-2 mb-6">
              <CalculatorIcon className="w-5 h-5" />
              <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold`}>Hesap Makinesi</h3>
            </div>

            {/* Display */}
            <div className={`${settings.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'} rounded-lg p-4 mb-4`}>
              <div className={`text-right ${isMobile ? 'text-xl' : 'text-2xl'} font-mono font-bold`}>
                {display}
              </div>
            </div>

            {/* KDV Buttons */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <button
                onClick={addVAT}
                className={`bg-green-600 hover:bg-green-700 text-white font-medium ${isMobile ? 'py-3 px-2 text-sm' : 'py-2 px-4'} rounded-lg transition-colors touch-target`}
              >
                +KDV (%{settings.vatRate || 18})
              </button>
              <button
                onClick={removeVAT}
                className={`bg-red-600 hover:bg-red-700 text-white font-medium ${isMobile ? 'py-3 px-2 text-sm' : 'py-2 px-4'} rounded-lg transition-colors touch-target`}
              >
                -KDV (%{settings.vatRate || 18})
              </button>
            </div>

            {/* Calculator Buttons */}
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={clearCalculator}
                className={`bg-red-500 hover:bg-red-600 text-white font-medium ${isMobile ? 'py-4 text-sm' : 'py-3'} rounded-lg transition-colors col-span-2 touch-target`}
              >
                Temizle
              </button>
              <button
                onClick={() => setDisplay(display.slice(0, -1) || '0')}
                className={`${settings.theme === 'dark' ? 'bg-gray-600 hover:bg-gray-500' : 'bg-gray-300 hover:bg-gray-400'} font-medium ${isMobile ? 'py-4' : 'py-3'} rounded-lg transition-colors col-span-2 flex items-center justify-center touch-target`}
              >
                <Delete className="w-4 h-4" />
              </button>

              {/* Numbers and Operations */}
              {[7, 8, 9, '/'].map((item) => (
                <button
                  key={item}
                  onClick={() => typeof item === 'number' ? inputNumber(String(item)) : inputOperation(item)}
                  className={`${
                    typeof item === 'number'
                      ? settings.theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  } font-medium ${isMobile ? 'py-4' : 'py-3'} rounded-lg transition-colors flex items-center justify-center touch-target`}
                >
                  {item === '/' ? <Divide className="w-4 h-4" /> : item}
                </button>
              ))}

              {[4, 5, 6, '*'].map((item) => (
                <button
                  key={item}
                  onClick={() => typeof item === 'number' ? inputNumber(String(item)) : inputOperation(item)}
                  className={`${
                    typeof item === 'number'
                      ? settings.theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  } font-medium ${isMobile ? 'py-4' : 'py-3'} rounded-lg transition-colors flex items-center justify-center touch-target`}
                >
                  {item === '*' ? <X className="w-4 h-4" /> : item}
                </button>
              ))}

              {[1, 2, 3, '-'].map((item) => (
                <button
                  key={item}
                  onClick={() => typeof item === 'number' ? inputNumber(String(item)) : inputOperation(item)}
                  className={`${
                    typeof item === 'number'
                      ? settings.theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  } font-medium ${isMobile ? 'py-4' : 'py-3'} rounded-lg transition-colors flex items-center justify-center touch-target`}
                >
                  {item === '-' ? <Minus className="w-4 h-4" /> : item}
                </button>
              ))}

              <button
                onClick={() => inputNumber('0')}
                className={`${settings.theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} font-medium ${isMobile ? 'py-4' : 'py-3'} rounded-lg transition-colors col-span-2 touch-target`}
              >
                0
              </button>
              <button
                onClick={() => inputNumber('.')}
                className={`${settings.theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} font-medium ${isMobile ? 'py-4' : 'py-3'} rounded-lg transition-colors touch-target`}
              >
                .
              </button>
              <button
                onClick={() => inputOperation('+')}
                className={`bg-blue-600 hover:bg-blue-700 text-white font-medium ${isMobile ? 'py-4' : 'py-3'} rounded-lg transition-colors flex items-center justify-center touch-target`}
              >
                <Plus className="w-4 h-4" />
              </button>

              <button
                onClick={performCalculation}
                className={`bg-green-600 hover:bg-green-700 text-white font-medium ${isMobile ? 'py-4' : 'py-3'} rounded-lg transition-colors col-span-4 flex items-center justify-center touch-target`}
              >
                <Equal className="w-4 h-4 mr-2" />
                Hesapla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}