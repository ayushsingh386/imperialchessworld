import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase env vars not set. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env');
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

// ─── Types ───────────────────────────────────────────────────────────────────

export type TournamentStatus = 'upcoming' | 'ongoing' | 'completed';
export type TournamentCategory = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Tournament {
  id: string;
  name: string;
  description: string | null;
  organizer_name: string;
  contact_number: string | null;
  whatsapp_number: string | null;
  email: string | null;
  start_date: string;        // ISO date
  end_date: string;          // ISO date
  start_time: string | null; // HH:MM
  registration_deadline: string | null;
  entry_fee: number;
  max_participants: number | null;
  thumbnail_url: string | null;
  banner_url: string | null;
  terms_and_conditions: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  // joined
  categories?: TournamentCategoryRow[];
  registration_count?: number;
}

export interface TournamentCategoryRow {
  id: string;
  tournament_id: string;
  category: TournamentCategory;
  tournament_link: string | null;
}

export interface TournamentRegistration {
  id: string;
  tournament_id: string;
  category: TournamentCategory;
  student_name: string;
  age: number;
  mobile: string;
  email: string;
  lichess_id: string;
  lichess_username: string | null;
  lichess_rating: number | null;
  registered_at: string;
}

// ─── Status helper ────────────────────────────────────────────────────────────

export function getTournamentStatus(start: string, end: string): TournamentStatus {
  const now = new Date();
  const s = new Date(start);
  const e = new Date(end + 'T23:59:59');
  if (now < s) return 'upcoming';
  if (now >= s && now <= e) return 'ongoing';
  return 'completed';
}
