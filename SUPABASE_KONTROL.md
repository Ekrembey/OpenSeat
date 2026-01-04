# Supabase Kontrol Listesi

## ✅ Yapılması Gerekenler

### 1. Realtime'ı Etkinleştirme

Supabase Dashboard'da:

1. **Table Editor** → `tables` tablosuna gidin
2. Tablonun üstündeki **"Enable Realtime"** butonuna tıklayın
3. Aynı işlemi `requests` tablosu için de yapın (isteğe bağlı)

**Veya SQL ile:**

```sql
-- Realtime'ı etkinleştir
ALTER PUBLICATION supabase_realtime ADD TABLE public.tables;
ALTER PUBLICATION supabase_realtime ADD TABLE public.requests;
```

### 2. RLS Politikalarını Kontrol Etme

SQL Editor'de çalıştırın:

```sql
-- RLS'in aktif olduğunu kontrol et
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('users', 'tables', 'requests');

-- Tüm politikaları görüntüle
SELECT * FROM pg_policies WHERE schemaname = 'public';
```

### 3. Foreign Key Constraint'leri Kontrol Etme

```sql
-- Foreign key'leri kontrol et
SELECT
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
AND tc.table_schema = 'public';
```

### 4. Test Kullanıcı Oluşturma (Opsiyonel)

Authentication → Users → "Add user" ile test kullanıcısı oluşturabilirsiniz.

### 5. API Keys Kontrolü

Settings → API bölümünden:
- ✅ Project URL doğru mu?
- ✅ anon/public key doğru mu?
- ✅ service_role key'i güvenli tutuluyor mu? (asla client-side'da kullanmayın!)

## 🔍 Sorun Giderme

### Realtime çalışmıyor mu?
- Table Editor'da "Enable Realtime" butonuna tıklayın
- Supabase projenizin aktif olduğundan emin olun

### RLS hataları mı alıyorsunuz?
- SQL Editor'da RLS politikalarını kontrol edin
- Test kullanıcısı ile giriş yapmayı deneyin

### Foreign key hataları mı?
- `users` tablosunun önce oluşturulduğundan emin olun
- `auth.users` tablosunun mevcut olduğundan emin olun

