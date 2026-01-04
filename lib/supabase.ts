/**
 * Supabase Client Konfigürasyonu
 * 
 * Kullanım:
 * 1. Supabase projenizi oluşturun: https://supabase.com
 * 2. Project Settings > API bölümünden URL ve anon key'i alın
 * 3. .env dosyası oluşturun ve aşağıdaki değişkenleri ekleyin:
 *    EXPO_PUBLIC_SUPABASE_URL=your-project-url
 *    EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
 * 4. expo install expo-constants ile Constants'ı yükleyin (opsiyonel)
 */

import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

// Environment variables'dan al (expo-constants kullanarak)
const supabaseUrl = 
  Constants.expoConfig?.extra?.supabaseUrl || 
  process.env.EXPO_PUBLIC_SUPABASE_URL || 
  'https://placeholder.supabase.co';

const supabaseAnonKey = 
  Constants.expoConfig?.extra?.supabaseAnonKey || 
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 
  'placeholder-key';

// Geçici olarak placeholder değerlerle çalışabilmesi için (development)
// Production'da mutlaka doldurulmalı
if (!supabaseUrl || !supabaseAnonKey || 
    supabaseUrl === 'https://placeholder.supabase.co' || 
    supabaseAnonKey === 'placeholder-key') {
  console.warn(
    '⚠️ Supabase URL ve Anon Key tanımlanmamış. ' +
    'Lütfen .env dosyasında EXPO_PUBLIC_SUPABASE_URL ve EXPO_PUBLIC_SUPABASE_ANON_KEY değişkenlerini ayarlayın. ' +
    'Şu anda placeholder değerler kullanılıyor.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Veritabanı tip tanımlamaları (TypeScript için)
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          name: string;
          avatar_url: string | null;
          bio: string | null;
          reputation_score: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['users']['Insert']>;
      };
      tables: {
        Row: {
          id: string;
          host_id: string;
          location_lat: number;
          location_long: number;
          venue_name: string;
          activity_type: 'meal' | 'coffee' | 'drink' | 'party';
          payment_preference: 'host_pays' | 'split' | 'guest_pays' | 'game_decides';
          status: 'open' | 'full' | 'completed';
          vibe_tag: string | null;
          max_guests: number;
          current_guests: number;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['tables']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['tables']['Insert']>;
      };
      requests: {
        Row: {
          id: string;
          table_id: string;
          user_id: string;
          status: 'pending' | 'accepted' | 'rejected';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['requests']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['requests']['Insert']>;
      };
    };
  };
};

