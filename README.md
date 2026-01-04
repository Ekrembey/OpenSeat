# OpenSeat 🪑

Sosyalleşmek, yemek yemek veya etkinliklere katılmak için birbirine davet (masa) açan mobil uygulama.

## 🚀 Özellikler

- 📍 **Harita Görünümü**: Yakındaki masaları haritada görüntüle
- 📋 **Masa Listesi**: Aşağıdan yukarı kayan liste görünümü
- 🎲 **Challenge Mode**: Ödeme şeklini zar atarak belirle
- 🔍 **Filtreleme**: Aktivite tipi ve ödeme tercihine göre filtrele
- 💬 **Realtime Updates**: Supabase Realtime ile anlık güncellemeler
- 🎨 **Glassmorphism UI**: Modern, koyu tema tasarım

## 🛠 Teknoloji Yığını

- **Framework**: React Native (Expo SDK 52)
- **Navigation**: Expo Router (File-based routing)
- **Backend**: Supabase (Auth, Postgres DB, Realtime)
- **Styling**: NativeWind (TailwindCSS) v4
- **Harita**: react-native-maps
- **İkonlar**: lucide-react-native
- **Dil**: TypeScript

## 📦 Kurulum

### 1. Bağımlılıkları Yükleyin

```bash
npm install
```

### 2. Supabase Kurulumu

1. [Supabase](https://supabase.com) hesabı oluşturun
2. Yeni bir proje oluşturun
3. SQL Editor'de `supabase/schema.sql` dosyasını çalıştırın
4. Project Settings > API bölümünden URL ve anon key'i kopyalayın

### 3. Environment Variables

`.env.example` dosyasını `.env` olarak kopyalayın ve değerleri doldurun:

```bash
cp .env.example .env
```

`.env` dosyasını düzenleyin:

```env
EXPO_PUBLIC_SUPABASE_URL=your-supabase-project-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Uygulamayı Çalıştırın

```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web
```

## 📁 Proje Yapısı

```
/open-seat
  ├── /app                 # Expo Router sayfaları
  │     ├── (tabs)         # Tab navigasyonu
  │     │     ├── index.tsx      # Ana sayfa (Harita + Liste)
  │     │     ├── create.tsx     # Masa oluşturma
  │     │     ├── profile.tsx    # Profil
  │     │     └── [id].tsx       # Masa detay
  │     └── _layout.tsx    # Root layout
  ├── /components          # UI Bileşenleri
  │     ├── /ui            # Temel bileşenler
  │     │     ├── Button.tsx
  │     │     ├── Input.tsx
  │     │     └── Badge.tsx
  │     └── /cards        # Kart bileşenleri
  │           └── TableCard.tsx
  ├── /lib                 # Yardımcı fonksiyonlar
  │     └── supabase.ts   # Supabase client
  ├── /constants           # Sabitler
  │     └── Colors.ts     # Renk paleti
  ├── /types               # TypeScript tipleri
  │     └── index.ts
  └── /supabase            # Veritabanı şeması
        └── schema.sql
```

## 🎨 Tasarım Sistemi

### Renk Paleti

- **Arka Plan**: `#0F172A` (Slate-900)
- **Primary Gradient**: `#7C3AED` → `#F97316`
- **Action**: `#FFD700` (Altın Sarısı)
- **Metin**: `#F8FAFC` (Beyaz) / `#94A3B8` (Açık Gri)

### Glassmorphism

Kartlar ve paneller için hafif transparan arka plan, blur efekti ve ince border kullanılmıştır.

## 📱 Özellikler Detayı

### Challenge Mode

Eğer bir masanın ödeme tercihi `game_decides` ise, detay sayfasında "Zar At" butonu görünür. Zar sonucuna göre ödeme şekli belirlenir:
- 1-2: Ev Sahibi Ödüyor
- 3-4: Eşit Bölüşüm
- 5-6: Misafir Ödüyor

### Filtreleme

Ana sayfada filtre butonu ile:
- Aktivite tipine göre (Kahve, Yemek, vb.)
- Ödeme tercihine göre (Ismarlayanlar, vb.)

filtreleme yapabilirsiniz.

## 🔐 Güvenlik

- Row Level Security (RLS) politikaları aktif
- Kullanıcılar sadece kendi verilerini düzenleyebilir
- Açık masalar herkes tarafından görüntülenebilir

## 📝 Notlar

- Konum izni gereklidir (harita ve mesafe hesaplama için)
- Supabase Realtime subscription aktif (masa güncellemeleri için)
- Android için Google Maps API key gerekebilir

## 🚧 Geliştirme Durumu

- ✅ Temel UI bileşenleri
- ✅ Harita görünümü
- ✅ Masa listesi
- ✅ Masa oluşturma
- ✅ Challenge Mode (Zar At)
- ✅ Filtreleme
- ⏳ Chat özelliği (gelecek)
- ⏳ Bildirimler (gelecek)
- ⏳ Profil düzenleme (gelecek)

## 📄 Lisans

MIT

