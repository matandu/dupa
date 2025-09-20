# Karakayalar Yediemin ve Oto Kurtarma Takip Sistemi

Modern web teknolojileri ile geliştirilmiş **IndexedDB** destekli web uygulaması.

## 🔀 Proje Dalları

Bu proje **IndexedDB** depolama teknolojisini kullanır:

### 📱 **IndexedDB Versiyonu (AKTİF)**
- Tarayıcıda çalışır
- IndexedDB ile GB'larca depolama
- Fotoğraf depolama desteği
- Yüksek performans
- Dayanıklı veri saklama

### 💻 **Electron Versiyonu (PLANLANAN)**
- Masaüstü uygulaması desteği
- Dosya sistemi depolama
- Sınırsız kapasite

## Özellikler

- 🚗 Yediemin araç giriş/çıkış işlemleri
- 🚛 Oto kurtarıcı iş takibi
- 💸 Gider yönetimi
- 📊 Detaylı raporlar ve grafikler
- 🔔 Periyodik bakım hatırlatmaları
- 🌙 Koyu/Açık tema desteği
- 💾 IndexedDB ile gelişmiş veri saklama
- 📸 Yüksek çözünürlüklü fotoğraf depolama

## Kurulum ve Çalıştırma

### Geliştirme Ortamı

```bash
# Bağımlılıkları yükle
npm install

# Web geliştirme sunucusunu başlat
npm run dev

# Electron ile geliştirme (otomatik reload)
npm run electron:dev
```

### Üretim Build'i

```bash
# Web uygulamasını build et
npm run build

# Electron uygulamasını paketleme (exe, dmg, AppImage)
npm run electron:dist
```

### Kurulum Dosyası Oluşturma

1. `npm run electron:dist` komutunu çalıştırın
2. `dist-electron` klasöründe kurulum dosyaları oluşacak:
   - **Windows**: `.exe` kurulum dosyası
   - **macOS**: `.dmg` dosyası
   - **Linux**: `.AppImage` dosyası

## Sistem Gereksinimleri

- **Windows**: Windows 10/11 (x64)
- **macOS**: macOS 10.14+ (Intel/Apple Silicon)
- **Linux**: Ubuntu 18.04+ veya eşdeğeri (x64)

## Teknolojiler

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Desktop**: Electron
- **Charts**: Chart.js, React-Chartjs-2
- **Build Tool**: Vite
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Proje Yapısı

```
├── src/                    # React uygulaması
│   ├── components/         # React bileşenleri
│   ├── context/           # Context API
│   ├── hooks/             # Custom hooks
│   ├── types/             # TypeScript tipleri
│   └── utils/             # Yardımcı fonksiyonlar
├── electron/              # Electron ana süreç dosyaları
│   ├── main.js           # Ana Electron dosyası
│   ├── preload.js        # Preload script
│   └── assets/           # İkonlar
├── dist/                  # Build çıktısı
└── dist-electron/         # Paketlenmiş uygulamalar
```

## Önemli Notlar

- Veriler tarayıcının **IndexedDB**'sinde saklanır
- **GB'larca depolama** kapasitesi
- **Fotoğraf depolama** desteği
- Düzenli yedek almanız önerilir (Ayarlar > Yedekleme)
- Uygulama tamamen offline çalışır
- İlk kurulumda varsayılan çekici ve birim bilgileri yüklenir
- localStorage'dan IndexedDB'ye otomatik migration desteği

## Geliştirici Notları

### İkon Dosyaları

`electron/assets/` klasörüne aşağıdaki ikon dosyalarını ekleyin:
- `icon.png` (512x512, Linux için)
- `icon.ico` (Windows için)
- `icon.icns` (macOS için)

### Build Komutları

```bash
# Sadece web build
npm run build

# Electron paketleme (tüm platformlar)
npm run electron:dist

# Sadece mevcut platform için paketleme
npm run electron:pack
```

## Lisans

Bu proje Karakayalar firması için özel olarak geliştirilmiştir.