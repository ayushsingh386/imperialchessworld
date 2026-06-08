import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchTournament } from '@/lib/tournaments';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { TournamentForm } from '@/components/admin/TournamentForm';
import type { Tournament } from '@/lib/supabase';
import { ChevronLeft, Loader2 } from 'lucide-react';

export default function TournamentEditPage() {
  return (
    <AdminGuard>
      <TournamentEditInner />
    </AdminGuard>
  );
}

function TournamentEditInner() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: tournament, isLoading } = useQuery({
    queryKey: ['tournament', id],
    queryFn: () => fetchTournament(id!),
    enabled: !!id,
  });

  const handleSuccess = (_: Tournament) => navigate('/admin/tournaments');

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 flex items-center h-14 gap-3">
          <Link to="/admin/tournaments" className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
            <ChevronLeft size={18} />
          </Link>
          <h1 className="font-black text-sm uppercase tracking-widest truncate">
            Edit: {tournament?.name ?? '…'}
          </h1>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-muted-foreground" size={24} /></div>
        ) : tournament ? (
          <div className="bg-white border border-border rounded-[2rem] p-6 sm:p-8 shadow-sm">
            <TournamentForm tournament={tournament} onSuccess={handleSuccess} />
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-16">Tournament not found.</p>
        )}
      </div>
    </div>
  );
}
