import { format, differenceInHours, differenceInMinutes, parseISO } from 'date-fns';

export function formatDateTime(date: Date): { date: string; time: string } {
  return {
    date: format(date, 'yyyy-MM-dd'),
    time: format(date, 'HH:mm')
  };
}

export function isNightTow(time: string): boolean {
  const hour = parseInt(time.split(':')[0]);
  return hour >= 22 || hour < 7;
}

export function calculateParkingDuration(entryDate: string, entryTime: string, exitDate: string, exitTime: string): string {
  const entry = parseISO(`${entryDate}T${entryTime}`);
  const exit = parseISO(`${exitDate}T${exitTime}`);
  
  // Gün farkını hesapla (giriş ve çıkış günleri dahil)
  const entryDateOnly = new Date(entry.getFullYear(), entry.getMonth(), entry.getDate());
  const exitDateOnly = new Date(exit.getFullYear(), exit.getMonth(), exit.getDate());
  const daysDifference = Math.floor((exitDateOnly.getTime() - entryDateOnly.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  
  if (daysDifference === 1) {
    return `1 gün`;
  } else {
    return `${daysDifference} gün`;
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY'
  }).format(amount);
}

export function formatCurrencyWithHiding(amount: number, hideAmounts: boolean): string {
  if (hideAmounts) {
    return '****';
  }
  return formatCurrency(amount);
}

export function checkMaintenanceAlerts(alerts: Array<{ dueDate: string; description: string; vehiclePlate: string }>): Array<{ dueDate: string; description: string; vehiclePlate: string; daysLeft: number }> {
  const now = new Date();
  
  return alerts.filter(alert => {
    const dueDate = parseISO(alert.dueDate);
    const daysLeft = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysLeft <= 10 && daysLeft >= 0;
  }).map(alert => ({
    ...alert,
    daysLeft: Math.ceil((parseISO(alert.dueDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  }));
}