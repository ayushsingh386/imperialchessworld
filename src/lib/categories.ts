import type { TournamentCategory } from './supabase';

// ─── Rating → Category mapping ────────────────────────────────────────────────

export function getRatingCategory(rating: number): TournamentCategory {
  if (rating < 1000) return 'Beginner';
  if (rating < 1400) return 'Intermediate';
  return 'Advanced';
}

export function getCategoryColor(category: TournamentCategory): string {
  switch (category) {
    case 'Beginner':     return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Intermediate': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Advanced':     return 'bg-purple-100 text-purple-800 border-purple-200';
  }
}

export function getCategoryRange(category: TournamentCategory): string {
  switch (category) {
    case 'Beginner':     return 'Rating < 1000';
    case 'Intermediate': return 'Rating 1000–1399';
    case 'Advanced':     return 'Rating 1400+';
  }
}

export function isEligible(playerRating: number, tournamentCategory: TournamentCategory): boolean {
  return getRatingCategory(playerRating) === tournamentCategory;
}
