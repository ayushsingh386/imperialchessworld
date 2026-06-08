import { supabase } from './supabase';
import type { Tournament, TournamentRegistration, TournamentCategory } from './supabase';

// ─── Tournaments ──────────────────────────────────────────────────────────────

export async function fetchTournaments(): Promise<Tournament[]> {
  const { data, error } = await supabase
    .from('tournaments')
    .select(`
      *,
      categories:tournament_categories(*),
      registration_count:tournament_registrations(count)
    `)
    .eq('is_published', true)
    .order('start_date', { ascending: false });

  if (error) throw error;
  return (data ?? []).map((t: any) => ({
    ...t,
    registration_count: t.registration_count?.[0]?.count ?? 0,
  }));
}

export async function fetchAllTournaments(): Promise<Tournament[]> {
  const { data, error } = await supabase
    .from('tournaments')
    .select(`
      *,
      categories:tournament_categories(*),
      registration_count:tournament_registrations(count)
    `)
    .order('start_date', { ascending: false });

  if (error) throw error;
  return (data ?? []).map((t: any) => ({
    ...t,
    registration_count: t.registration_count?.[0]?.count ?? 0,
  }));
}

export async function fetchTournament(id: string): Promise<Tournament> {
  const { data, error } = await supabase
    .from('tournaments')
    .select(`
      *,
      categories:tournament_categories(*),
      registration_count:tournament_registrations(count)
    `)
    .eq('id', id)
    .single();

  if (error) throw error;
  return {
    ...data,
    registration_count: data.registration_count?.[0]?.count ?? 0,
  };
}

export async function createTournament(payload: Partial<Tournament>): Promise<Tournament> {
  const { data, error } = await supabase
    .from('tournaments')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTournament(id: string, payload: Partial<Tournament>): Promise<Tournament> {
  const { data, error } = await supabase
    .from('tournaments')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTournament(id: string): Promise<void> {
  const { error } = await supabase.from('tournaments').delete().eq('id', id);
  if (error) throw error;
}

// ─── Categories ───────────────────────────────────────────────────────────────

export async function upsertCategories(
  tournamentId: string,
  categories: { category: TournamentCategory; tournament_link: string | null }[]
): Promise<void> {
  await supabase.from('tournament_categories').delete().eq('tournament_id', tournamentId);
  if (categories.length > 0) {
    const { error } = await supabase.from('tournament_categories').insert(
      categories.map((c) => ({ ...c, tournament_id: tournamentId }))
    );
    if (error) throw error;
  }
}

// ─── Registrations ────────────────────────────────────────────────────────────

export async function registerForTournament(
  payload: Omit<TournamentRegistration, 'id' | 'registered_at'>
): Promise<TournamentRegistration> {
  // Check for duplicate
  const { data: existing } = await supabase
    .from('tournament_registrations')
    .select('id')
    .eq('tournament_id', payload.tournament_id)
    .eq('lichess_id', payload.lichess_id.toLowerCase())
    .maybeSingle();

  if (existing) throw new Error('You have already registered for this tournament with this Lichess ID.');

  const { data, error } = await supabase
    .from('tournament_registrations')
    .insert({ ...payload, lichess_id: payload.lichess_id.toLowerCase() })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function fetchRegistrations(tournamentId: string): Promise<TournamentRegistration[]> {
  const { data, error } = await supabase
    .from('tournament_registrations')
    .select('*')
    .eq('tournament_id', tournamentId)
    .order('registered_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

// ─── Image Upload ─────────────────────────────────────────────────────────────

export async function uploadTournamentImage(
  file: File,
  type: 'thumbnail' | 'banner'
): Promise<string> {
  const ext = file.name.split('.').pop();
  const path = `${type}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from('tournament-images')
    .upload(path, file, { cacheControl: '3600', upsert: false });

  if (error) throw error;

  const { data } = supabase.storage.from('tournament-images').getPublicUrl(path);
  return data.publicUrl;
}
