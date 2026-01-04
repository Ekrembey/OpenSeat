# OpenSeat Kurulum Rehberi

## 📦 1. Paket Kurulumu

Aşağıdaki komutları sırayla çalıştırın:

```bash
# Ana bağımlılıklar
npm install

# Expo CLI (global, eğer yoksa)
npm install -g expo-cli
```

## 🔧 2. Supabase Kurulumu

### Adım 1: Supabase Projesi Oluşturma

1. [https://supabase.com](https://supabase.com) adresine gidin
2. Hesap oluşturun veya giriş yapın
3. "New Project" butonuna tıklayın
4. Proje adı: `openseat` (veya istediğiniz isim)
5. Database Password oluşturun (güvenli bir şifre)
6. Region seçin (en yakın bölgeyi seçin)
7. "Create new project" butonuna tıklayın

### Adım 2: Veritabanı Şemasını Oluşturma

1. Supabase Dashboard'da sol menüden **SQL Editor**'a tıklayın
2. "New query" butonuna tıklayın
3. `supabase/schema.sql` dosyasının içeriğini kopyalayın
4. SQL Editor'a yapıştırın
5. "Run" butonuna tıklayın (veya Ctrl+Enter)
6. Başarılı mesajını görmelisiniz

### Adım 3: API Anahtarlarını Alma

1. Sol menüden **Settings** > **API**'ye gidin
2. **Project URL**'i kopyalayın (örn: `https://xxxxxxxxxxxxx.supabase.co`)
3. **anon public** key'i kopyalayın (uzun bir JWT token)

## 🔐 3. Environment Variables

Proje kök dizininde `.env` dosyası oluşturun:

```bash
# Windows PowerShell
New-Item -Path .env -ItemType File

# Mac/Linux
touch .env
```

`.env` dosyasına aşağıdaki içeriği ekleyin:

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**ÖNEMLİ**: Değerleri kendi Supabase projenizden aldığınız URL ve key ile değiştirin!

## 🗺️ 4. Google Maps API Key (Android için - Opsiyonel)

Android'de harita görünümü için Google Maps API key gerekebilir:

1. [Google Cloud Console](https://console.cloud.google.com/)'a gidin
2. Yeni proje oluşturun veya mevcut projeyi seçin
3. **APIs & Services** > **Library**'ye gidin
4. "Maps SDK for Android" ve "Maps SDK for iOS" API'lerini etkinleştirin
5. **Credentials** bölümünden API key oluşturun
6. `app.json` dosyasına ekleyin:

```json
{
  "expo": {
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "YOUR_API_KEY_HERE"
        }
      }
    }
  }
}
```

## 🚀 5. Uygulamayı Çalıştırma

### Development Server'ı Başlatma

```bash
npm start
```

veya

```bash
npx expo start
```

### Platform Seçimi

Terminal'de şu komutları kullanabilirsiniz:

- **iOS Simulator**: `i` tuşuna basın veya `npm run ios`
- **Android Emulator**: `a` tuşuna basın veya `npm run android`
- **Web Browser**: `w` tuşuna basın veya `npm run web`
- **Fiziksel Cihaz**: Expo Go uygulamasını indirin ve QR kodu tarayın

## ✅ 6. Test Etme

### İlk Test Adımları

1. Uygulama açıldığında konum izni isteyecek → **İzin Ver**
2. Ana sayfada harita görünmeli
3. Alt kısımda masa listesi görünmeli (henüz masa yoksa boş olabilir)
4. **Masa Aç** sekmesine gidin
5. Yeni bir masa oluşturun:
   - Mekan adı: "Test Kafe"
   - Konum: "Konumumu Al" butonuna tıklayın
   - Diğer alanları doldurun
   - "Masayı Oluştur" butonuna tıklayın
6. Ana sayfaya dönün → Yeni masanız haritada ve listede görünmeli

## 🐛 Sorun Giderme

### "Supabase URL ve Anon Key tanımlanmalıdır" Hatası

- `.env` dosyasının proje kök dizininde olduğundan emin olun
- `.env` dosyasındaki değerlerin doğru olduğundan emin olun
- Uygulamayı yeniden başlatın (`npm start`)

### Harita Görünmüyor

- Android için Google Maps API key ekleyin (yukarıdaki adım 4)
- iOS için genellikle ekstra ayar gerekmez
- Fiziksel cihazda test edin (emulator'de bazen sorun olabilir)

### Konum İzni Verilmiyor

- Cihaz ayarlarından uygulamaya konum izni verin
- iOS: Settings > Privacy > Location Services
- Android: Settings > Apps > OpenSeat > Permissions > Location

### "Module not found" Hataları

```bash
# node_modules'ı temizle ve yeniden yükle
rm -rf node_modules
npm install

# Expo cache'i temizle
npx expo start --clear
```

## 📱 Build Alma

### Android APK

```bash
eas build --platform android
```

veya

```bash
npx expo build:android
```

### iOS

```bash
eas build --platform ios
```

**Not**: iOS build için Apple Developer hesabı gereklidir.

## 🎉 Başarılı Kurulum!

Artık OpenSeat uygulamanız çalışıyor! İyi eğlenceler! 🪑

