import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Lock, User as UserIcon, Eye, EyeOff, AlertTriangle } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

export default function Login({ onLogin }: LoginProps) {
  const { settings, setCurrentUser, addNotification } = useApp();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      // Get users from localStorage
      const usersData = localStorage.getItem('users');
      const users = usersData ? JSON.parse(usersData) : [
        {
          id: '1',
          username: 'Admin',
          password: 'admin123',
          role: 'admin',
          securityQuestion: 'En sevdiğiniz renk nedir?',
          securityAnswer: 'mavi',
          createdAt: new Date().toISOString(),
          lastLogin: undefined
        }
      ];
      
      // Find user
      const user = users.find((u: any) => 
        u.username.toLowerCase() === formData.username.toLowerCase() && 
        u.password === formData.password
      );
      
      if (user) {
        // Update last login
        const updatedUsers = users.map((u: any) => 
          u.id === user.id ? { ...u, lastLogin: new Date().toISOString() } : u
        );
        localStorage.setItem('users', JSON.stringify(updatedUsers));
        
        // Set current user
        setCurrentUser({ ...user, lastLogin: new Date().toISOString() });
        addNotification({ type: 'success', message: 'Başarıyla giriş yapıldı!' });
        onLogin();
      } else {
        setError('Kullanıcı adı veya şifre hatalı!');
      }
    } catch (err) {
      setError('Giriş sırasında bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full p-4 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
    settings.theme === 'dark' 
      ? 'bg-gray-700 border-gray-600 text-white' 
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  return (
    <div className={`min-h-screen flex items-center justify-center ${
      settings.theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className={`max-w-md w-full mx-4 ${
        settings.theme === 'dark' ? 'bg-gray-800' : 'bg-white'
      } rounded-lg shadow-xl p-8`}>
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-blue-600 mb-2">
            {settings.companyName}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Sisteme giriş yapın
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Kullanıcı Adı
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className={`${inputClass} pl-10`}
                placeholder="Kullanıcı adınızı girin"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Şifre
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className={`${inputClass} pl-10 pr-10`}
                placeholder="Şifrenizi girin"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && (
            <div>
              <div className="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg p-3 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0" />
                <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-4 rounded-lg transition-colors"
          >
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>
      </div>
    </div>
  );
}