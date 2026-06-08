import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchTournament, fetchRegistrations } from '@/lib/tournaments';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { RegistrationsTable } from '@/components/admin/RegistrationsTable';
import { ChevronLeft, Loader2 } from 'lucide-react';

export default function TournamentRegistrationsPage() {
  return (
    <AdminGuard>
      <RegistrationsInner />
    </AdminGuard>
  );
}

function RegistrationsInner() {
  const { id } = useParams<{ id: string }>();

  const { data: tournament } = useQuery({
    queryKey: ['tournament', id],
    queryFn: () => fetchTournament(id!),
    enabled: !!id,
  });

  const { data: registrations = [], isLoading } = useQuery({
    queryKey: ['registrations', id],
    queryFn: () => fetchRegistrations(id!),
    enabled: !!id,
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex items-center h-14 gap-3">
          <Link to="/admin/tournaments" className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
            <ChevronLeft size={18} />
          </Link>
          <div>
            <h1 className="font-black text-sm uppercase tracking-widest leading-none">Registrations</h1>
            {tournament && <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{tournament.name}</p>}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-muted-foreground" size={24} /></div>
        ) : (
          <div className="bg-white border border-border rounded-[2rem] p-6 shadow-sm">
            <RegistrationsTable
              registrations={registrations}
              tournamentName={tournament?.name ?? 'Tournament'}
            />
          </div>
        )}
      </div>
    </div>
  );
}
