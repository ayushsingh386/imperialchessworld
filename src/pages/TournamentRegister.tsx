import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchTournament } from '@/lib/tournaments';
import { getTournamentStatus } from '@/lib/supabase';
import { RegistrationForm } from '@/components/registration/RegistrationForm';
import type { TournamentCategory } from '@/lib/supabase';
import { StatusBadge } from '@/components/tournaments/StatusBadge';
import { ChevronLeft, Loader2 } from 'lucide-react';

const VALID_CATEGORIES: TournamentCategory[] = ['Beginner', 'Intermediate', 'Advanced'];

export default function TournamentRegisterPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') as TournamentCategory | null;

  const { data: tournament, isLoading, error } = useQuery({
    queryKey: ['tournament', id],
    queryFn: () => fetchTournament(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-muted-foreground" size={28} />
      </div>
    );
  }

  if (error || !tournament) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <span className="text-5xl">♟</span>
        <h2 className="text-xl font-bold">Tournament not found</h2>
        <Link to="/tournaments" className="text-sm text-brand-coral underline">Back to tournaments</Link>
      </div>
    );
  }

  const t = tournament;
  const status = getTournamentStatus(t.start_date, t.end_date);
  const deadlinePassed = t.registration_deadline ? new Date() > new Date(t.registration_deadline) : false;
  const isFull = t.max_participants != null && (t.registration_count ?? 0) >= t.max_participants;

  // Closed states
  if (status === 'completed' || deadlinePassed || isFull) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
        <span className="text-5xl">🔒</span>
        <h2 className="text-2xl font-black text-foreground">Registration Closed</h2>
        <p className="text-sm text-muted-foreground text-center max-w-xs">
          {status === 'completed' ? 'This tournament has already ended.' : isFull ? 'This tournament is full.' : 'The registration deadline has passed.'}
        </p>
        <Link to={`/tournaments/${t.id}`} className="mt-2 px-6 py-3 rounded-xl bg-foreground text-background text-sm font-bold uppercase tracking-wider hover:opacity-80 transition-opacity">
          View Tournament
        </Link>
      </div>
    );
  }

  // If only one category, use it automatically
  const availableCategories = t.categories ?? [];
  const defaultCategory = categoryParam && VALID_CATEGORIES.includes(categoryParam)
    ? categoryParam
    : availableCategories[0]?.category ?? 'Beginner';

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-surface/50">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 py-6">
          <Link to={`/tournaments/${t.id}`} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ChevronLeft size={14} /> Back to {t.name}
          </Link>
          <div className="flex items-start gap-3">
            {t.thumbnail_url && (
              <img src={t.thumbnail_url} alt={t.name} className="w-14 h-14 rounded-xl object-cover border border-border shrink-0" />
            )}
            <div>
              <StatusBadge status={status} />
              <h1 className="mt-1 text-xl font-black text-foreground">{t.name}</h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                {new Date(t.start_date).toLocaleDateString('en-IN', { dateStyle: 'long' })}
                {t.entry_fee > 0 && ` · ₹${t.entry_fee} entry fee`}
              </p>
            </div>
          </div>

          {/* Category selector */}
          {availableCategories.length > 1 && (
            <div className="flex gap-2 mt-4 flex-wrap">
              {availableCategories.map((c) => (
                <Link
                  key={c.id}
                  to={`/tournaments/${t.id}/register?category=${c.category}`}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                    defaultCategory === c.category
                      ? 'bg-foreground text-background border-foreground'
                      : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground'
                  }`}
                >
                  {c.category}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Form */}
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-10">
        <div className="bg-white border border-border rounded-[2rem] p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-black text-foreground mb-1">Register for {defaultCategory}</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Fill in your details below. Your Lichess rating will be verified automatically.
          </p>
          <RegistrationForm 
            tournament={t} 
            category={defaultCategory as TournamentCategory} 
            categoryLink={availableCategories.find(c => c.category === defaultCategory)?.tournament_link}
          />
        </div>
      </div>
    </div>
  );
}
