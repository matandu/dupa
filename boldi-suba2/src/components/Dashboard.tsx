import React from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrencyWithHiding } from '../utils/dateHelpers';
import { 
  Car, 
  Truck, 
  DollarSign, 
  BarChart3, 
  Settings, 
  LogOut,
  Calculator,
  Bell
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { settings, reminders, setReminders, setSettings, addNotification, currentUser, systemNotifications, setSystemNotifications } = useApp();
  const [isMobile, setIsMobile] = React.useState(false);

  // Detect mobile device
  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Check for backup reminder (every Monday)
  React.useEffect(() => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const todayString = today.toISOString().split('T')[0];
    
    if (dayOfWeek === 1 && settings.lastBackupReminder !== todayString) {
      // It's Monday and we haven't shown reminder today
      const backupNotification = {
        id: Date.now().toString(),
        type: 'system' as const,
        title: 'Yedekleme Hatırlatması',
        message: 'Haftalık yedek alma zamanı! Verilerinizi yedeklemeyi unutmayın.',
        timestamp: Date.now(),
        isRead: false,
        priority: 'medium' as const
      };
      
      setSystemNotifications(prev => [backupNotification, ...prev]);
      
      // Update last reminder date
      setSettings(prev => ({
        ...prev,
        lastBackupReminder: todayString
      }));
    }
  }, [settings.lastBackupReminder, setSettings, setSystemNotifications]);

  // Check for due reminders
  React.useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const dueReminders = reminders.filter(reminder =>
      !reminder.isCompleted && 
      !reminder.notificationSent && 
      reminder.dueDate <= today
    );
    
    dueReminders.forEach(reminder => {
      const dueNotification = {
        id: Date.now().toString() + reminder.id,
        type: 'reminder' as const,
        title: 'Hatırlatma Zamanı!',
        message: `${reminder.title} - ${reminder.description}`,
        timestamp: Date.now(),
        isRead: false,
        priority: reminder.priority,
        relatedId: reminder.id
      };
      
      setSystemNotifications(prev => [dueNotification, ...prev]);
      
      // Mark as notification sent
      setReminders(prev => 
        prev.map(r => 
          r.id === reminder.id ? { ...r, notificationSent: true } : r
        )
      );
    });
  }, [reminders, setSystemNotifications, setReminders]);

  const menuItems = [
    {
      id: 'vehicle-operations',
      title: 'Yediemin İşlemleri',
      icon: Car,
      description: 'Araç giriş/çıkış işlemleri ve kayıt listeleme',
      color: 'bg-blue-500 hover:bg-blue-600',
      allowedRoles: ['admin', 'employee']
    },
    {
      id: 'tow-truck-operations',
      title: 'Oto Kurtarıcı İşlemleri',
      icon: Truck,
      description: 'Çekici iş kayıtları ve periyodik takip',
      color: 'bg-green-500 hover:bg-green-600',
      allowedRoles: ['admin', 'employee']
    },
    {
      id: 'expense-management',
      title: 'Gider Ekleme',
      icon: DollarSign,
      description: 'Otopark ve çekici giderlerini yönet',
      color: 'bg-yellow-500 hover:bg-yellow-600',
      allowedRoles: ['admin', 'employee']
    },
    {
      id: 'calculator',
      title: 'Hesaplama Aracı',
      icon: Calculator,
      description: 'Otopark ve çekici ücret hesaplama',
      color: 'bg-indigo-500 hover:bg-indigo-600',
      allowedRoles: ['admin', 'employee']
    },
    {
      id: 'reminders',
      title: 'Hatırlatmalar',
      icon: Bell,
      description: 'Ödemeler, faturalar ve diğer hatırlatmalar',
      color: 'bg-orange-500 hover:bg-orange-600',
      allowedRoles: ['admin', 'employee']
    },
    {
      id: 'reports',
      title: 'Raporlar',
      icon: BarChart3,
      description: 'Gelir/gider grafikleri ve analiz',
      color: 'bg-purple-500 hover:bg-purple-600',
      allowedRoles: ['admin']
    },
    {
      id: 'settings',
      title: 'Ayarlar',
      icon: Settings,
      description: 'Sistem ayarları ve konfigürasyon',
      color: 'bg-gray-500 hover:bg-gray-600',
      allowedRoles: ['admin']
    },
    {
      id: 'exit',
      title: 'Çıkış',
      icon: LogOut,
      description: 'Uygulamadan çıkış yap',
      color: 'bg-red-500 hover:bg-red-600',
      allowedRoles: ['admin', 'employee']
    }
  ];

  // Filter menu items based on user role
  const filteredMenuItems = menuItems.filter(item => 
    item.allowedRoles.includes(currentUser?.role || 'employee')
  );

  const handleExit = () => {
    if (window.confirm('Uygulamadan çıkmak istediğinize emin misiniz?')) {
      window.close();
    }
  };

  return (
    <div className="max-w-6xl mx-auto mobile-container">
      <div className="mb-8">
        <h2 className={`${isMobile ? 'text-2xl' : 'text-3xl'} font-bold mb-2`}>Ana Sayfa</h2>
        <p className={`text-gray-600 dark:text-gray-300 ${isMobile ? 'text-sm' : ''}`}>
          Hoş geldiniz! Yapmak istediğiniz işlemi seçin.
        </p>
      </div>

      <div className={`grid ${isMobile ? 'grid-cols-2 gap-3' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'}`}>
        {filteredMenuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => item.id === 'exit' ? handleExit() : onNavigate(item.id)}
              className={`${item.color} ${settings.theme === 'dark' ? 'bg-opacity-80' : ''} text-white ${isMobile ? 'p-4 iphone-12-compact' : 'p-6'} rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl touch-target`}
            >
              <div className={`flex flex-col items-center text-center ${isMobile ? 'space-y-2' : 'space-y-4'}`}>
                <Icon className={`${isMobile ? 'w-8 h-8' : 'w-12 h-12'}`} />
                <h3 className={`${isMobile ? 'text-sm iphone-12-text' : 'text-xl'} font-semibold`}>{item.title}</h3>
                {!isMobile && (
                  <p className="text-sm opacity-90">{item.description}</p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}