import React, { createContext, useContext, ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { VehicleEntry, TowTruckJob, Expense, AppSettings, MaintenanceAlert, Notification, Reminder, User, SystemNotification } from '../types';

interface AppContextType {
  vehicleEntries: VehicleEntry[];
  setVehicleEntries: (entries: VehicleEntry[] | ((prev: VehicleEntry[]) => VehicleEntry[])) => void;
  towTruckJobs: TowTruckJob[];
  setTowTruckJobs: (jobs: TowTruckJob[] | ((prev: TowTruckJob[]) => TowTruckJob[])) => void;
  expenses: Expense[];
  setExpenses: (expenses: Expense[] | ((prev: Expense[]) => Expense[])) => void;
  maintenanceAlerts: MaintenanceAlert[];
  setMaintenanceAlerts: (alerts: MaintenanceAlert[] | ((prev: MaintenanceAlert[]) => MaintenanceAlert[])) => void;
  reminders: Reminder[];
  setReminders: (reminders: Reminder[] | ((prev: Reminder[]) => Reminder[])) => void;
  systemNotifications: SystemNotification[];
  setSystemNotifications: (notifications: SystemNotification[] | ((prev: SystemNotification[]) => SystemNotification[])) => void;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  settings: AppSettings;
  setSettings: (settings: AppSettings | ((prev: AppSettings) => AppSettings)) => void;
  notifications: Notification[];
  setNotifications: (notifications: Notification[] | ((prev: Notification[]) => Notification[])) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const defaultSettings: AppSettings = {
  theme: 'dark',
  companyName: 'Karakayalar Yediemin ve Oto Kurtarma',
  towTrucks: [
    { id: '1', plate: '50AEE290', name: 'Çekici 1' },
    { id: '2', plate: '50AEE291', name: 'Çekici 2' }
  ],
  units: [
    { id: '1', name: 'Trafik Polisi' },
    { id: '2', name: 'Zabıta' },
    { id: '3', name: 'Jandarma' }
  ],
  expenseCategories: [
    { id: '1', name: 'Mazot', type: 'truck' },
    { id: '2', name: 'Yağ', type: 'truck' },
    { id: '3', name: 'Tamir', type: 'truck' },
    { id: '4', name: 'Sigorta', type: 'truck' },
    { id: '5', name: 'Muayene', type: 'truck' },
    { id: '6', name: 'Elektrik', type: 'parking' },
    { id: '7', name: 'Su', type: 'parking' },
    { id: '8', name: 'Temizlik', type: 'parking' }
  ],
  vehicleTypes: [
    { id: '1', name: 'Otomobil', dailyRate: 50, towingRate: 200, towingPerKm: 5 },
    { id: '2', name: 'Motosiklet', dailyRate: 25, towingRate: 100, towingPerKm: 3 },
    { id: '3', name: 'Kamyonet', dailyRate: 75, towingRate: 300, towingPerKm: 8 },
    { id: '4', name: 'Minibüs', dailyRate: 100, towingRate: 400, towingPerKm: 10 },
    { id: '5', name: 'Kamyon', dailyRate: 150, towingRate: 600, towingPerKm: 15 }
  ],
  lastBackupReminder: undefined,
  hideAmounts: false,
  storageQuota: 5120, // 5GB in MB
  storageUsed: 0,
  vatRate: 18 // Varsayılan KDV oranı %18
};

// Default admin user
const defaultUsers: User[] = [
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

export function AppProvider({ children }: { children: ReactNode }) {
  // Local storage hooks
  const [vehicleEntries, setVehicleEntries] = useLocalStorage<VehicleEntry[]>('vehicleEntries', []);
  const [towTruckJobs, setTowTruckJobs] = useLocalStorage<TowTruckJob[]>('towTruckJobs', []);
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses', []);
  const [maintenanceAlerts, setMaintenanceAlerts] = useLocalStorage<MaintenanceAlert[]>('maintenanceAlerts', []);
  const [reminders, setReminders] = useLocalStorage<Reminder[]>('reminders', []);
  const [systemNotifications, setSystemNotifications] = useLocalStorage<SystemNotification[]>('systemNotifications', []);
  const [currentUser, setCurrentUser] = useLocalStorage<User | null>('currentUser', null);
  const [settings, setSettings] = useLocalStorage<AppSettings>('settings', defaultSettings);
  const [users, setUsers] = useLocalStorage<User[]>('users', defaultUsers);
  const [notifications, setNotifications] = React.useState<Notification[]>([]);

  // Ensure default admin user exists
  React.useEffect(() => {
    if (users.length === 0) {
      setUsers(defaultUsers);
    }
  }, [users, setUsers]);

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: Date.now()
    };
    setNotifications(prev => [newNotification, ...prev.slice(0, 9)]); // Keep only last 10 notifications
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== newNotification.id));
    }, 5000);
  };

  // Ensure settings always have default values
  const safeSettings = {
    ...defaultSettings,
    ...settings,
    towTrucks: Array.isArray(settings?.towTrucks) && settings.towTrucks.length > 0 ? settings.towTrucks : defaultSettings.towTrucks,
    units: Array.isArray(settings?.units) && settings.units.length > 0 ? settings.units : defaultSettings.units,
    expenseCategories: Array.isArray(settings?.expenseCategories) && settings.expenseCategories.length > 0 ? settings.expenseCategories : defaultSettings.expenseCategories,
    vehicleTypes: Array.isArray(settings?.vehicleTypes) && settings.vehicleTypes.length > 0 ? settings.vehicleTypes : defaultSettings.vehicleTypes
  };

  return (
    <AppContext.Provider value={{
      vehicleEntries,
      setVehicleEntries,
      towTruckJobs,
      setTowTruckJobs,
      expenses,
      setExpenses,
      maintenanceAlerts,
      setMaintenanceAlerts,
      reminders,
      setReminders,
      systemNotifications,
      setSystemNotifications,
      currentUser,
      setCurrentUser,
      settings: safeSettings,
      setSettings,
      notifications,
      setNotifications,
      addNotification
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}