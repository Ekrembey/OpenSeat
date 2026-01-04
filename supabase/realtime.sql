-- Realtime'ı Etkinleştirme
-- Supabase SQL Editor'de çalıştırın

-- Tables tablosu için Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.tables;

-- Requests tablosu için Realtime (isteğe bağlı)
ALTER PUBLICATION supabase_realtime ADD TABLE public.requests;

-- Kontrol: Hangi tablolar Realtime'da aktif?
SELECT 
  schemaname,
  tablename
FROM pg_publication_tables
WHERE pubname = 'supabase_realtime'
AND schemaname = 'public';

