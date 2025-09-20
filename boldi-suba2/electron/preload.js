// Preload script - güvenlik için gerekli
const { contextBridge } = require('electron');

// Güvenli API'ler burada tanımlanabilir
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  version: process.versions.electron
});