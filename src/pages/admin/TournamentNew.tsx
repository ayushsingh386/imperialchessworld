import { useNavigate } from 'react-router-dom';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { TournamentForm } from '@/components/admin/TournamentForm';
import type { Tournament } from '@/lib/supabase';
import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TournamentNewPage() {
  return (
    <AdminGuard>
      <TournamentNewInner />
    </AdminGuard>
  );
}

function TournamentNewInner() {
  const navigate = useNavigate();
  const handleSuccess = (t: Tournament) => navigate(`/admin/tournaments/${t.id}/edit`);

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 flex items-center h-14 gap-3">
          <Link to="/admin/tournaments" className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
            <ChevronLeft size={18} />
          </Link>
          <h1 className="font-black text-sm uppercase tracking-widest">Create Tournament</h1>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
        <div className="bg-white border border-border rounded-[2rem] p-6 sm:p-8 shadow-sm">
          <TournamentForm onSuccess={handleSuccess} />
        </div>
      </div>
    </div>
  );
}
