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

// ─── Camp Registration Interface ──────────────────────────────────────────────

export interface CampRegistration {
  id: string;
  parent_name: string;
  whatsapp: string;
  alternate_number: string | null;
  email: string;
  student_name: string;
  dob: string;
  gender: string;
  age: number | null;
  level: 'Rookie' | 'Challenger' | '';
  city: string;
  chess_experience: string | null;
  preferred_quest: string | null;
  preferred_timing: string;
  learning_goals: string | null;
  how_heard: string | null;
  device: string | null;
  parent_assistance: string | null;
  info_consent: boolean;
  comm_consent: boolean;
  payment_id: string | null;
  registered_at: string;
}

// ─── Camp Form Data Interface ──────────────────────────────────────────────────

export interface CampFormData {
  parentName: string;
  whatsapp: string;
  alternateNumber: string;
  email: string;
  studentName: string;
  dob: string;
  gender: string;
  age: number | "";
  level: "Rookie" | "Challenger" | "";
  city: string;
  chessExperience: string;
  preferredQuest: string;
  preferredTiming: string;
  learningGoals: string[];
  howHeard: string;
  device: string;
  parentAssistance: string;
  infoConsent: boolean;
  commConsent: boolean;
}

// ─── Enquiry Interface ────────────────────────────────────────────────────────

export interface Enquiry {
  id?: string;
  form_type: 'Contact Us' | 'Free Trial Booking';
  name?: string;
  email?: string;
  whatsapp?: string;
  message?: string;
  kid_name?: string;
  age?: number | null;
  level?: string;
  country?: string;
  city?: string;
  timezone?: string;
  language?: string;
  created_at?: string;
}
