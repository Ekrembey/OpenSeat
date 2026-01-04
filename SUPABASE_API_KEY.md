# Supabase API Key Düzeltme Rehberi

## ❌ Sorun
"Invalid API key" hatası alıyorsunuz. Mevcut key formatı yanlış olabilir.

## ✅ Çözüm

### 1. Supabase Dashboard'a Gidin
1. [supabase.com](https://supabase.com) → Projenize gidin
2. Sol menüden **Settings** → **API**'ye tıklayın

### 2. Doğru API Key'i Bulun

**Project URL:**
- `https://inkrazupczmjghenvfhh.supabase.co` (bu doğru görünüyor)

**anon public key:**
- **DOĞRU FORMAT:** `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (uzun bir JWT token)
- **YANLIŞ FORMAT:** `sb_publishable_...` (bu eski veya yanlış bir format)

### 3. .env Dosyasını Güncelleyin

`.env` dosyasında şu satırı bulun:
```
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_XSCFVdODuO3M5VPQRxx6vQ_yXGs_t50D
```

Bunu Supabase Dashboard'dan aldığınız **anon public** key ile değiştirin:
```
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlua3JhenVwY3ptamhlbnZmaGgiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTY5ODc2NTQzMCwiZXhwIjoyMDE0MzQxNDMwfQ.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**ÖNEMLİ:** 
- `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9` ile başlayan uzun bir token olmalı
- `sb_publishable_` ile başlayan key'ler yanlış!

### 4. Uygulamayı Yeniden Başlatın

```bash
# Terminal'de Ctrl+C ile durdurun
# Sonra:
npx expo start --tunnel --clear
```

### 5. Kontrol

- `.env` dosyasındaki key'in `eyJ...` ile başladığından emin olun
- Supabase Dashboard'dan kopyalarken tüm key'i aldığınızdan emin olun (çok uzun bir string)

## 🔍 API Key Nerede?

Supabase Dashboard → Settings → API → **anon public** key

Bu key genellikle 200+ karakter uzunluğunda bir JWT token'dır.

