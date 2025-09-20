// Storage capacity checker and manager for IndexedDB
export class StorageManager {
  // Check IndexedDB usage
  static async getIndexedDBUsage(): Promise<{ used: number; available: number; total: number }> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      try {
        const estimate = await navigator.storage.estimate();
        const used = (estimate.usage || 0) / (1024 * 1024); // Convert to MB
        const quota = (estimate.quota || 0) / (1024 * 1024); // Convert to MB
        return {
          used,
          available: quota - used,
          total: quota
        };
      } catch (e) {
        console.warn('Could not get storage estimate');
      }
    }
    
    return { used: 0, available: 1000, total: 1000 }; // Default estimate
  }

  // Check if IndexedDB is supported
  static isIndexedDBSupported(): boolean {
    return 'indexedDB' in window;
  }

  // Get specific database size
  static async getDatabaseSize(dbName: string = 'KarakayalarDB'): Promise<number> {
    try {
      const db = await this.openIndexedDB(dbName);
      let totalSize = 0;
      
      const transaction = db.transaction(['data'], 'readonly');
      const store = transaction.objectStore(dbName);
      
      return new Promise((resolve) => {
        const request = store.openCursor();
        request.onsuccess = (event) => {
          const cursor = (event.target as IDBRequest).result;
          if (cursor) {
            totalSize += JSON.stringify(cursor.value).length;
            cursor.continue();
          } else {
            resolve(totalSize / (1024 * 1024)); // Convert to MB
          }
        };
        request.onerror = () => resolve(0);
      });
    } catch (error) {
      console.error('Could not calculate database size:', error);
      return 0;
    }
  }

  // Migrate data from localStorage to IndexedDB
  static async migrateFromLocalStorage(): Promise<boolean> {
    if (!this.isIndexedDBSupported()) {
      return false;
    }

    try {
      // Get all localStorage data
      const data: Record<string, any> = {};
      const keys = [
        'vehicleEntries',
        'towTruckJobs', 
        'expenses',
        'maintenanceAlerts',
        'reminders',
        'systemNotifications',
        'currentUser',
        'settings',
        'notifications'
      ];

      keys.forEach(key => {
        const item = localStorage.getItem(key);
        if (item) {
          try {
            data[key] = JSON.parse(item);
          } catch (e) {
            console.warn(`Could not parse ${key} from localStorage`);
          }
        }
      });

      // Open IndexedDB
      const db = await this.openIndexedDB();
      
      // Store data in IndexedDB
      const transaction = db.transaction(['data'], 'readwrite');
      const store = transaction.objectStore('data');
      
      for (const [key, value] of Object.entries(data)) {
        await new Promise<void>((resolve, reject) => {
          const request = store.put(value, key);
          request.onsuccess = () => resolve();
          request.onerror = () => reject(request.error);
        });
      }

      // Clear localStorage after successful migration
      keys.forEach(key => localStorage.removeItem(key));

      return true;
    } catch (error) {
      console.error('Migration from localStorage failed:', error);
      return false;
    }
  }

  // Open IndexedDB connection
  private static openIndexedDB(dbName: string = 'KarakayalarDB'): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName, 12);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains('data')) {
          db.createObjectStore('data');
        }
      };
    });
  }

  // Clear all IndexedDB data
  static async clearAllData(): Promise<boolean> {
    try {
      const db = await this.openIndexedDB();
      const transaction = db.transaction(['data'], 'readwrite');
      const store = transaction.objectStore('data');
      
      return new Promise((resolve, reject) => {
        const request = store.clear();
        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error('Failed to clear IndexedDB data:', error);
      return false;
    }
  }

  // Export all data from IndexedDB
  static async exportAllData(): Promise<Record<string, any> | null> {
    try {
      const db = await this.openIndexedDB();
      const transaction = db.transaction(['data'], 'readonly');
      const store = transaction.objectStore('data');
      
      return new Promise((resolve, reject) => {
        const data: Record<string, any> = {};
        const request = store.openCursor();
        
        request.onsuccess = (event) => {
          const cursor = (event.target as IDBRequest).result;
          if (cursor) {
            data[cursor.key as string] = cursor.value;
            cursor.continue();
          } else {
            resolve(data);
          }
        };
        
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error('Failed to export IndexedDB data:', error);
      return null;
    }
  }
}