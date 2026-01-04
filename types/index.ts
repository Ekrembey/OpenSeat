/**
 * OpenSeat TypeScript Tip Tanımlamaları
 */

export type ActivityType = 'meal' | 'coffee' | 'drink' | 'party';
export type PaymentPreference = 'host_pays' | 'split' | 'guest_pays' | 'game_decides';
export type TableStatus = 'open' | 'full' | 'completed';
export type RequestStatus = 'pending' | 'accepted' | 'rejected';

export interface User {
  id: string;
  name: string;
  avatar_url: string | null;
  bio: string | null;
  reputation_score: number;
  created_at: string;
  updated_at: string;
}

export interface Table {
  id: string;
  host_id: string;
  location_lat: number;
  location_long: number;
  venue_name: string;
  activity_type: ActivityType;
  payment_preference: PaymentPreference;
  status: TableStatus;
  vibe_tag: string | null;
  max_guests: number;
  current_guests: number;
  description: string | null;
  created_at: string;
  updated_at: string;
  // İlişkili veriler (join ile gelecek)
  host?: User;
  requests?: TableRequest[];
}

export interface TableRequest {
  id: string;
  table_id: string;
  user_id: string;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
  // İlişkili veriler
  user?: User;
  table?: Table;
}

export interface Location {
  latitude: number;
  longitude: number;
}

export interface TableCardProps {
  table: Table;
  onPress?: (table: Table) => void;
  distance?: number; // Metre cinsinden mesafe
}

