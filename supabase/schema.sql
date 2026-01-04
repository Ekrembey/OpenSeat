-- OpenSeat Veritabanı Şeması
-- Supabase SQL Editor'de çalıştırın

-- Users tablosu (Supabase Auth ile entegre)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  reputation_score INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tables (Masalar) tablosu
CREATE TABLE IF NOT EXISTS public.tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  location_lat DOUBLE PRECISION NOT NULL,
  location_long DOUBLE PRECISION NOT NULL,
  venue_name TEXT NOT NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('meal', 'coffee', 'drink', 'party')),
  payment_preference TEXT NOT NULL CHECK (payment_preference IN ('host_pays', 'split', 'guest_pays', 'game_decides')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'full', 'completed')),
  vibe_tag TEXT,
  max_guests INTEGER NOT NULL DEFAULT 4 CHECK (max_guests > 0 AND max_guests <= 10),
  current_guests INTEGER NOT NULL DEFAULT 1 CHECK (current_guests >= 1),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Requests (Katılım İstekleri) tablosu
CREATE TABLE IF NOT EXISTS public.requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_id UUID NOT NULL REFERENCES public.tables(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(table_id, user_id)
);

-- Indexler (Performans için)
CREATE INDEX IF NOT EXISTS idx_tables_host_id ON public.tables(host_id);
CREATE INDEX IF NOT EXISTS idx_tables_status ON public.tables(status);
CREATE INDEX IF NOT EXISTS idx_tables_location ON public.tables USING GIST (
  ll_to_earth(location_lat, location_long)
);
CREATE INDEX IF NOT EXISTS idx_requests_table_id ON public.requests(table_id);
CREATE INDEX IF NOT EXISTS idx_requests_user_id ON public.requests(user_id);
CREATE INDEX IF NOT EXISTS idx_requests_status ON public.requests(status);

-- Updated_at trigger fonksiyonu
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger'lar
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tables_updated_at BEFORE UPDATE ON public.tables
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_requests_updated_at BEFORE UPDATE ON public.requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Politikaları

-- Users tablosu için RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON public.users FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- Tables tablosu için RLS
ALTER TABLE public.tables ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view open tables"
  ON public.tables FOR SELECT
  USING (status = 'open' OR host_id = auth.uid());

CREATE POLICY "Users can create tables"
  ON public.tables FOR INSERT
  WITH CHECK (auth.uid() = host_id);

CREATE POLICY "Hosts can update own tables"
  ON public.tables FOR UPDATE
  USING (auth.uid() = host_id);

-- Requests tablosu için RLS
ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own requests"
  ON public.requests FOR SELECT
  USING (auth.uid() = user_id OR auth.uid() IN (
    SELECT host_id FROM public.tables WHERE id = table_id
  ));

CREATE POLICY "Users can create requests"
  ON public.requests FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Hosts can update requests for their tables"
  ON public.requests FOR UPDATE
  USING (auth.uid() IN (
    SELECT host_id FROM public.tables WHERE id = table_id
  ));

-- Fonksiyon: Yeni kullanıcı oluşturulduğunda users tablosuna ekle
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'Kullanıcı'),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: Auth.users'a yeni kullanıcı eklendiğinde
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

