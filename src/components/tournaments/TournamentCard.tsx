import { Link } from 'react-router-dom';
import type { Tournament } from '@/lib/supabase';
import { getTournamentStatus } from '@/lib/supabase';
import { StatusBadge } from './StatusBadge';
import { TournamentCountdown } from './TournamentCountdown';
import { getCategoryColor } from '@/lib/categories';
import { Calendar, Clock, Users, IndianRupee, Share2, MapPin } from 'lucide-react';

interface TournamentCardProps {
  tournament: Tournament;
  onShare?: (t: Tournament) => void;
}

const CHESS_FALLBACK = (
  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
    <span className="text-6xl opacity-20 select-none">♟</span>
  </div>
);

export function TournamentCard({ tournament: t, onShare }: TournamentCardProps) {
  const status = getTournamentStatus(t.start_date, t.end_date);
  const deadlinePassed = t.registration_deadline
    ? new Date() > new Date(t.registration_deadline)
    : false;
  const isFull = t.max_participants != null && (t.registration_count ?? 0) >= t.max_participants;
  const canRegister = !deadlinePassed && !isFull && status !== 'completed';

  const fillPct = t.max_participants
    ? Math.min(100, Math.round(((t.registration_count ?? 0) / t.max_participants) * 100))
    : null;

  return (
    <div className="group flex flex-col h-full rounded-[2rem] border border-border/50 bg-white overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-400">
      {/* Thumbnail */}
      <div className="relative w-full h-44 overflow-hidden bg-muted shrink-0">
        {t.thumbnail_url ? (
          <img src={t.thumbnail_url} alt={t.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : CHESS_FALLBACK}

        <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
          <StatusBadge status={status} />
        </div>

        <button
          onClick={() => onShare?.(t)}
          className="absolute top-3 right-3 p-1.5 rounded-full bg-white/80 backdrop-blur text-gray-700 hover:bg-white hover:text-brand-coral transition-colors"
          title="Share"
        >
          <Share2 size={14} />
        </button>
      </div>

      <div className="flex flex-col flex-1 p-5 gap-3">
        {/* Categories */}
        {t.categories && t.categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {t.categories.map((c) => (
              <span key={c.id} className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${getCategoryColor(c.category)}`}>
                {c.category}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <h3 className="text-base font-bold text-foreground leading-tight line-clamp-2 tracking-tight">
          {t.name}
        </h3>

        {/* Meta */}
        <div className="space-y-1.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Calendar size={12} className="shrink-0" />
            <span>{new Date(t.start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              {t.end_date !== t.start_date && ` – ${new Date(t.end_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
            </span>
          </div>
          {t.start_time && (
            <div className="flex items-center gap-1.5">
              <Clock size={12} className="shrink-0" />
              <span>{t.start_time}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <MapPin size={12} className="shrink-0" />
            <span className="truncate">{t.organizer_name}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <IndianRupee size={12} className="shrink-0" />
            <span>{t.entry_fee === 0 ? 'Free' : `₹${t.entry_fee}`}</span>
          </div>
        </div>

        {/* Registration bar */}
        {fillPct !== null && (
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><Users size={10} />{t.registration_count ?? 0} registered</span>
              <span>{t.max_participants} max</span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${fillPct >= 90 ? 'bg-red-500' : 'bg-brand-coral'}`}
                style={{ width: `${fillPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Countdown for upcoming */}
        {status === 'upcoming' && (
          <div className="pt-1">
            <p className="text-[9px] uppercase tracking-widest text-muted-foreground mb-1 font-bold">Starts in</p>
            <TournamentCountdown startDate={t.start_date} />
          </div>
        )}

        <div className="mt-auto pt-3 flex gap-2">
          <Link
            to={`/tournaments/${t.id}`}
            className="flex-1 text-center py-2.5 rounded-xl bg-foreground text-background text-xs font-bold uppercase tracking-wider hover:opacity-80 transition-opacity"
          >
            View Details
          </Link>
          {canRegister && (
            <Link
              to={`/tournaments/${t.id}/register`}
              className="flex-1 text-center py-2.5 rounded-xl bg-cta-gradient text-white text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
            >
              Register
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
