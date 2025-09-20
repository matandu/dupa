// Storage configuration for different builds
export type StorageType = 'localStorage' | 'indexedDB' | 'fileSystem';

export interface StorageConfig {
  type: StorageType;
  maxSize: number; // in MB
  features: {
    photos: boolean;
    offline: boolean;
    sync: boolean;
    backup: boolean;
  };
}

// Build-time configuration
export const getStorageConfig = (): StorageConfig => {
  // Check if we're in Electron environment
  const isElectron = typeof window !== 'undefined' && window.electronAPI;
  
  // Check build mode from environment
  const buildMode = import.meta.env.MODE;
  
  if (isElectron || buildMode === 'electron') {
    return {
      type: 'fileSystem',
      maxSize: Infinity,
      features: {
        photos: true,
        offline: true,
        sync: false,
        backup: true
      }
    };
  }
  
  if (buildMode === 'indexeddb') {
    return {
      type: 'indexedDB',
      maxSize: 1000, // 1GB
      features: {
        photos: true,
        offline: true,
        sync: false,
        backup: true
      }
    };
  }
  
  // Default: localStorage
  return {
    type: 'localStorage',
    maxSize: 10,
    features: {
      photos: false,
      offline: true,
      sync: false,
      backup: true
    }
  };
};

export const STORAGE_CONFIG = getStorageConfig();