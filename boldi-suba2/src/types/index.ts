export interface VehicleEntry {
  id: string;
  plate: string;
  towTruckPlate: string;
  date: string;
  time: string;
  reason: string;
  brand: string;
  model: string;
  description?: string;
  unit: string;
  exitDate?: string;
  exitTime?: string;
  deliveredBy?: string;
  receivedBy?: string;
  receivedByTC?: string;
  receivedByPhone?: string;
  fee?: number;
  status: 'parked' | 'released';
  isNightTow?: boolean;
  parkingDuration?: string;
  documentPhoto?: string;
  vehiclePhoto?: string;
  exitDocumentPhoto?: string;
}

export interface TowTruckJob {
  id: string;
  truckPlate: string;
  date: string;
  description: string;
  type: 'income' | 'expense';
  amount: number;
  photo?: string;
  vehiclePlate?: string;
  phoneNumber?: string;
  pickupLocation?: string;
  dropoffLocation?: string;
  paymentMethod?: 'cash' | 'bank' | 'credit';
  originalPaymentMethod?: 'cash' | 'bank' | 'credit';
  paymentDate?: string;
}

export interface Expense {
  id: string;
  type: 'parking' | 'truck';
  category?: string;
  vehiclePlate?: string;
  description: string;
  amount: number;
  date: string;
}

export interface TowTruck {
  id: string;
  plate: string;
  name: string;
}

export interface Unit {
  id: string;
  name: string;
}

export interface MaintenanceAlert {
  id: string;
  vehiclePlate: string;
  type: 'insurance' | 'inspection' | 'maintenance';
  dueDate: string;
  description: string;
  isActive: boolean;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  type: 'truck' | 'parking';
}

export interface VehicleType {
  id: string;
  name: string;
  dailyRate: number;
  towingRate: number;
  towingPerKm: number;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  timestamp: number;
}

export interface Reminder {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  type: 'payment' | 'invoice' | 'meeting' | 'other';
  isCompleted: boolean;
  priority: 'low' | 'medium' | 'high';
  isRead: boolean;
  notificationSent: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  companyName: string;
  companyLogo?: string;
  towTrucks: TowTruck[];
  units: Unit[];
  expenseCategories: ExpenseCategory[];
  vehicleTypes: VehicleType[];
  lastBackupReminder?: string;
  hideAmounts: boolean;
  storageQuota: number; // in MB
  storageUsed: number; // in MB
  vatRate: number; // KDV oranı (varsayılan 18)
}

export interface User {
  id: string;
  username: string;
  password: string;
  role: 'admin' | 'employee';
  securityQuestion: string;
  securityAnswer: string;
  createdAt: string;
  lastLogin?: string;
}

export interface SystemNotification {
  id: string;
  type: 'reminder' | 'system' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: number;
  isRead: boolean;
  priority: 'low' | 'medium' | 'high';
  relatedId?: string; // For linking to reminders, etc.
}