import { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchTournaments } from '@/lib/tournaments';
import { getTournamentStatus, supabase } from '@/lib/supabase';
import { TournamentCard } from '@/components/tournaments/TournamentCard';
import { SkeletonCard } from '@/components/tournaments/SkeletonCard';
import { ShareModal } from '@/components/tournaments/ShareModal';
import type { Tournament, TournamentStatus } from '@/lib/supabase';
import { Search, Plus, LayoutDashboard, LogIn } from 'lucide-react';
import { PageLayout } from '@/components/site/PageLayout';
import { Link } from 'react-router-dom';

const STATUS_TABS: { label: string; value: TournamentStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'Live Now', value: 'ongoing' },
  { label: 'Completed', value: 'completed' },
];

const CATEGORY_OPTIONS = ['All', 'Beginner', 'Intermediate', 'Advanced'] as const;

export default function TournamentsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TournamentStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [shareTarget, setShareTarget] = useState<Tournament | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setIsAdmin(!!data.session);
    });
  }, []);
  const { data: tournaments = [], isLoading, error } = useQuery({
    queryKey: ['tournaments'],
    queryFn: fetchTournaments,
  });

  const filtered = useMemo(() => {
    return tournaments.filter((t) => {
      const status = getTournamentStatus(t.start_date, t.end_date);
      const matchStatus = statusFilter === 'all' || status === statusFilter;
      const matchSearch = t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.organizer_name.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'All' ||
        t.categories?.some((c) => c.category === categoryFilter);
      return matchStatus && matchSearch && matchCategory;
    });
  }, [tournaments, statusFilter, search, categoryFilter]);

  return (
    <PageLayout
      eyebrow="Imperial Chess World"
      title={<>♟ <span className="text-brand-gradient">Tournaments</span></>}
      description="Register for upcoming chess tournaments, track live events, and review completed championships."
    >
      <section className="py-12 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Search + Filter Row */}
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tournaments…"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {CATEGORY_OPTIONS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* Status Tabs */}
          <div className="flex gap-2 mb-8 overflow-x-auto pb-1 scrollbar-hide">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setStatusFilter(tab.value)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all ${
                  statusFilter === tab.value
                    ? 'bg-foreground text-background'
                    : 'border border-border text-muted-foreground hover:border-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Grid */}
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : error ? (
            <EmptyState
              icon="⚠️"
              title="Failed to load tournaments"
              subtitle="Please check your connection and try again."
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon="♟"
              title="No tournaments found"
              subtitle={search || statusFilter !== 'all' || categoryFilter !== 'All'
                ? 'Try adjusting your filters.'
                : 'Check back soon for upcoming tournaments!'}
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((t) => (
                <TournamentCard key={t.id} tournament={t} onShare={setShareTarget} />
              ))}
            </div>
          )}
        </div>
      </section>

      <ShareModal tournament={shareTarget} onClose={() => setShareTarget(null)} />

      {/* Floating Admin Button — bottom-LEFT, always above FloatingActions */}
      <div className="fixed bottom-6 left-6 z-[200] flex flex-col items-start gap-2">
        {isAdmin ? (
          <>
            <Link
              to="/admin/tournaments"
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-border shadow-lg text-xs font-bold uppercase tracking-widest text-foreground hover:bg-muted transition-all"
            >
              <LayoutDashboard size={14} />
              Dashboard
            </Link>
            <Link
              to="/admin/tournaments/new"
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-foreground text-background shadow-xl text-xs font-bold uppercase tracking-widest hover:opacity-80 transition-all"
            >
              <Plus size={16} />
              Add Tournament
            </Link>
          </>
        ) : (
          <Link
            to="/admin/login"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/80 backdrop-blur border border-border shadow text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-all"
          >
            <LogIn size={11} />
            Admin Login
          </Link>
        )}
      </div>
    </PageLayout>
  );
}

function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) {
  return (
    <div className="py-24 flex flex-col items-center justify-center gap-3 text-center">
      <span className="text-5xl">{icon}</span>
      <h3 className="text-lg font-bold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-xs">{subtitle}</p>
    </div>
  );
}
