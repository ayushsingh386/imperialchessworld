// ─── Lichess API Client ───────────────────────────────────────────────────────
// Uses a simple in-memory cache (15-min TTL) to avoid hammering the Lichess API.

export interface LichessPerf {
  rating: number;
  games: number;
  prog: number;
}

export interface LichessUser {
  id: string;
  username: string;
  perfs: {
    rapid?: LichessPerf;
    blitz?: LichessPerf;
    classical?: LichessPerf;
    bullet?: LichessPerf;
  };
  profile?: {
    country?: string;
    bio?: string;
    firstName?: string;
    lastName?: string;
  };
  online?: boolean;
  patron?: boolean;
  disabled?: boolean;
  tosViolation?: boolean;
}

interface CacheEntry {
  data: LichessUser;
  ts: number;
}

const CACHE = new Map<string, CacheEntry>();
const TTL = 1000 * 60 * 15; // 15 minutes

export async function fetchLichessUser(id: string): Promise<LichessUser> {
  const key = id.toLowerCase().trim();

  const cached = CACHE.get(key);
  if (cached && Date.now() - cached.ts < TTL) {
    return cached.data;
  }

  const res = await fetch(`https://lichess.org/api/user/${key}`, {
    headers: { Accept: 'application/json' },
  });

  if (res.status === 404) throw new Error('Lichess user not found');
  if (!res.ok) throw new Error(`Lichess API error: ${res.status}`);

  const data: LichessUser = await res.json();

  if (data.disabled) throw new Error('This Lichess account has been disabled');
  if (data.tosViolation) throw new Error('This account has a ToS violation');

  CACHE.set(key, { data, ts: Date.now() });
  return data;
}

/** Returns the player's primary classical/rapid/blitz rating (best available) */
export function getPrimaryRating(user: LichessUser): number {
  return (
    user.perfs?.rapid?.rating ??
    user.perfs?.classical?.rating ??
    user.perfs?.blitz?.rating ??
    user.perfs?.bullet?.rating ??
    0
  );
}
