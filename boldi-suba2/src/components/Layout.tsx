import React, { ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { checkMaintenanceAlerts } from '../utils/dateHelpers';
import { AlertTriangle, Bell, LogOut, User } from 'lucide-react';
import NotificationSystem from './NotificationSystem';
import NotificationCenter from './NotificationCenter';

interface LayoutProps {
  children: ReactNode;
  onLogout?: () => void;
}

export default function Layout({ children, onLogout }: LayoutProps) {
  const { settings, maintenanceAlerts, systemNotifications, currentUser } = useApp();
  const [showNotifications, setShowNotifications] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);
  const activeAlerts = checkMaintenanceAlerts(maintenanceAlerts.filter(alert => alert.isActive));
  const unreadNotifications = systemNotifications.filter(n => !n.isRead).length;

  // Detect mobile device
  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className={`min-h-screen mobile-container ${settings.theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Header */}
      <header className={`${settings.theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b px-4 md:px-6 py-3 md:py-4`}>
        <div className="flex items-center justify-between">
          <h1 className={`${isMobile ? 'text-lg' : 'text-2xl'} font-bold text-blue-600 truncate`}>
            {settings.companyName}
          </h1>
          <div className={`flex items-center ${isMobile ? 'space-x-2' : 'space-x-6'}`}>
            {/* User Info */}
            {!isMobile && (
              <div className="flex items-center space-x-2">
                <User className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {currentUser?.username} ({currentUser?.role === 'admin' ? 'Yönetici' : 'Çalışan'})
                </span>
              </div>
            )}

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors touch-target"
              >
                <Bell className="w-6 h-6" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center min-w-[20px]">
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </span>
                )}
              </button>
            </div>

            {/* Date */}
            {!isMobile && (
              <span className="text-sm opacity-70">
                {new Date().toLocaleDateString('tr-TR', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </span>
            )}

            {/* Mobile Date */}
            {isMobile && (
              <span className="text-xs opacity-70">
                {new Date().toLocaleDateString('tr-TR', { 
                  day: 'numeric',
                  month: 'short'
                })}
              </span>
            )}

            {/* Logout */}
            {onLogout && (
              <button
                onClick={onLogout}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 transition-colors touch-target"
                title="Çıkış Yap"
              >
                <LogOut className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>
        
        {/* Mobile User Info */}
        {isMobile && (
          <div className="flex items-center justify-center mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {currentUser?.username} ({currentUser?.role === 'admin' ? 'Yönetici' : 'Çalışan'})
              </span>
            </div>
          </div>
        )}
      </header>

      {/* Alert Bar */}
      {activeAlerts.length > 0 && (
        <div className="bg-red-600 text-white px-4 md:px-6 py-2 md:py-3">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 md:w-5 md:h-5 flex-shrink-0" />
            <span className={`font-semibold ${isMobile ? 'text-sm' : ''}`}>Dikkat!</span>
            <div className={`${isMobile ? 'text-sm' : ''} truncate`}>
              {activeAlerts.length} adet bakım/muayene tarihi yaklaşıyor
              {!isMobile && activeAlerts.map(alert => (
                <span key={alert.dueDate} className="ml-2">
                  {alert.vehiclePlate} - {alert.description} ({alert.daysLeft} gün kaldı)
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="p-3 md:p-6">
        {children}
      </main>
      
      <NotificationCenter 
        isOpen={showNotifications} 
        onClose={() => setShowNotifications(false)} 
      />
      <NotificationSystem />
    </div>
  );
}