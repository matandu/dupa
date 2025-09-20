import { useState, useEffect } from 'react';

interface IndexedDBConfig {
  dbName: string;
  version: number;
  storeName: string;
}

export function useIndexedDB<T>(key: string, initialValue: T, config?: IndexedDBConfig) {
  const dbConfig = {
    dbName: config?.dbName || 'KarakayalarDB',
    version: config?.version || 12,
    storeName: config?.storeName || 'data'
  };

  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize IndexedDB
  const initDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(dbConfig.dbName, dbConfig.version);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(dbConfig.storeName)) {
          db.createObjectStore(dbConfig.storeName);
        }
      };
    });
  };

  // Get data from IndexedDB
  const getData = async (): Promise<T> => {
    try {
      const db = await initDB();
      const transaction = db.transaction([dbConfig.storeName], 'readonly');
      const store = transaction.objectStore(dbConfig.storeName);
      
      return new Promise((resolve, reject) => {
        const request = store.get(key);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const result = request.result;
          resolve(result !== undefined ? result : initialValue);
        };
      });
    } catch (error) {
      console.error('IndexedDB get error:', error);
      return initialValue;
    }
  };

  // Set data to IndexedDB
  const setData = async (value: T): Promise<void> => {
    try {
      const db = await initDB();
      const transaction = db.transaction([dbConfig.storeName], 'readwrite');
      const store = transaction.objectStore(dbConfig.storeName);
      
      return new Promise((resolve, reject) => {
        const request = store.put(value, key);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
      });
    } catch (error) {
      console.error('IndexedDB set error:', error);
      throw error;
    }
  };

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const data = await getData();
        setStoredValue(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        console.error('Failed to load data from IndexedDB:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [key]);

  // Update function
  const setValue = async (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      await setData(valueToStore);
      setStoredValue(valueToStore);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save data');
      console.error('Failed to save data to IndexedDB:', err);
    }
  };

  return [storedValue, setValue, { isLoading, error }] as const;
}