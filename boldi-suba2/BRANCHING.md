# 🔀 Proje Dallanma Rehberi

Bu proje iki farklı depolama çözümü için dallanmıştır:

## 📋 **Mevcut Durum**
- **Ana Dal:** localStorage (5-10MB sınır)
- **Hedef:** İki farklı dal oluşturma

## 🎯 **Hedef Dallar**

### 🌐 **Dal 1: IndexedDB Versiyonu**
```bash
# IndexedDB versiyonu için build
npm run build:web
npm run setup:indexeddb
```

**Özellikler:**
- ✅ Tarayıcıda çalışır
- ✅ GB'larca depolama (IndexedDB)
- ✅ Fotoğraf depolama
- ✅ Offline çalışma
- ❌ Çoklu cihaz senkronizasyonu yok

### 💻 **Dal 2: Electron Versiyonu**
```bash
# Electron versiyonu için build
npm run build:electron
npm run electron:dist
```

**Özellikler:**
- ✅ Masaüstü uygulaması
- ✅ Sınırsız depolama (File System)
- ✅ En yüksek performans
- ✅ Sistem entegrasyonu
- ❌ Sadece masaüstü

## 🛠️ **Geliştirme Süreci**

### **1. Mevcut Durumu Koruma**
```bash
# Mevcut localStorage versiyonu çalışmaya devam eder
npm run dev
```

### **2. IndexedDB Dalına Geçiş**
```bash
# IndexedDB hook'larını aktifleştir
npm run setup:indexeddb
# Geliştirme modunda test et
npm run dev
```

### **3. Electron Dalına Geçiş**
```bash
# Electron özelliklerini aktifleştir
npm run setup:electron
# Electron'da test et
npm run electron:dev
```

## 📁 **Dosya Yapısı**

```
src/
├── config/
│   └── storage.ts          # Depolama konfigürasyonu
├── hooks/
│   ├── useLocalStorage.ts  # localStorage hook
│   ├── useIndexedDB.ts     # IndexedDB hook
│   └── useFileSystem.ts    # File System hook (Electron)
├── utils/
│   └── storageManager.ts   # Depolama yöneticisi
└── components/
    └── Settings.tsx        # Depolama ayarları
```

## 🔄 **Migration Süreci**

### **localStorage → IndexedDB**
```javascript
import { StorageManager } from './utils/storageManager';
await StorageManager.migrateToIndexedDB();
```

### **localStorage → File System (Electron)**
```javascript
// Electron ana sürecinde
const fs = require('fs');
const path = require('path');
// Veri dosyalarını kullanıcı dizinine kaydet
```

## 🚀 **Deployment**

### **Web Versiyonu (IndexedDB)**
```bash
npm run build:web
# dist/ klasörünü web sunucusuna deploy et
```

### **Masaüstü Versiyonu (Electron)**
```bash
npm run electron:dist
# dist-electron/ klasöründeki installer'ları dağıt
```

## 💡 **Hangi Dalı Seçmeli?**

| Özellik | localStorage | IndexedDB | Electron |
|---------|-------------|-----------|----------|
| Kapasite | 5-10MB | 1GB+ | Sınırsız |
| Fotoğraflar | ❌ | ✅ | ✅ |
| Kurulum | Kolay | Kolay | Orta |
| Performans | Hızlı | Orta | En Hızlı |
| Platform | Web | Web | Masaüstü |

## 🔧 **Geliştirici Notları**

- Her dal kendi `package.json` script'lerine sahip
- `src/config/storage.ts` build-time'da doğru konfigürasyonu seçer
- Migration araçları her iki dal için hazır
- Test senaryoları her dal için ayrı ayrı yazılmalı