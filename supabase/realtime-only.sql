-- SADECE REALTIME ETKİNLEŞTİRME
-- Bu dosyayı SQL Editor'de çalıştırın
-- Tüm schema'yı değil, sadece bu komutları çalıştırın!

-- Realtime'ı etkinleştir
ALTER PUBLICATION supabase_realtime ADD TABLE public.tables;
ALTER PUBLICATION supabase_realtime ADD TABLE public.requests;

