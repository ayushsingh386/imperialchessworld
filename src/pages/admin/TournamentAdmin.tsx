import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAllTournaments, deleteTournament } from '@/lib/tournaments';
import { getTournamentStatus, supabase } from '@/lib/supabase';
import { StatusBadge } from '@/components/tournaments/StatusBadge';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Users, Eye, LogOut, Trophy, TrendingUp } from 'lucide-react';

export default function TournamentAdminPage() {
  return (
    <AdminGuard>
      <AdminDashboardInner />
    </AdminGuard>
  );
}

function AdminDashboardInner() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: tournaments = [], isLoading } = useQuery({
    queryKey: ['tournaments-admin'],
    queryFn: fetchAllTournaments,
  });

  const deleteMut = useMutation({
    mutationFn: deleteTournament,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tournaments-admin'] });
      toast.success('Tournament deleted');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeletingId(id);
    await deleteMut.mutateAsync(id);
    setDeletingId(null);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin/login');
  };

  // Stats
  const stats = {
    total: tournaments.length,
    upcoming: tournaments.filter((t) => getTournamentStatus(t.start_date, t.end_date) === 'upcoming').length,
    ongoing: tournaments.filter((t) => getTournamentStatus(t.start_date, t.end_date) === 'ongoing').length,
    completed: tournaments.filter((t) => getTournamentStatus(t.start_date, t.end_date) === 'completed').length,
    registrations: tournaments.reduce((sum, t) => sum + (t.registration_count ?? 0), 0),
    revenue: tournaments.reduce((sum, t) => sum + ((t.registration_count ?? 0) * t.entry_fee), 0),
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Nav */}
      <div className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex items-center justify-between h-14">
          <div className="flex items-center gap-2">
            <Trophy size={18} className="text-brand-coral" />
            <span className="font-black text-sm uppercase tracking-widest">Tournament Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/tournaments" className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
              <Eye size={12} /> Public View
            </Link>
            <button onClick={handleLogout} className="text-xs text-muted-foreground hover:text-red-500 flex items-center gap-1 transition-colors">
              <LogOut size={12} /> Logout
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard label="Total" value={stats.total} icon="🏆" />
          <StatCard label="Upcoming" value={stats.upcoming} icon="📅" color="text-amber-600" />
          <StatCard label="Live" value={stats.ongoing} icon="🟢" color="text-emerald-600" />
          <StatCard label="Completed" value={stats.completed} icon="✅" color="text-gray-500" />
          <StatCard label="Registrations" value={stats.registrations} icon="👥" color="text-blue-600" />
          <StatCard label="Revenue" value={`₹${stats.revenue.toLocaleString('en-IN')}`} icon="💰" color="text-green-700" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-black text-foreground">Tournaments</h1>
          <Link
            to="/admin/tournaments/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-foreground text-background text-xs font-bold uppercase tracking-wider hover:opacity-80 transition-opacity"
          >
            <Plus size={14} /> New Tournament
          </Link>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="py-16 flex justify-center"><div className="animate-spin w-6 h-6 border-2 border-foreground border-t-transparent rounded-full" /></div>
        ) : tournaments.length === 0 ? (
          <div className="py-16 text-center">
            <span className="text-5xl">♟</span>
            <p className="mt-3 text-muted-foreground">No tournaments yet. Create your first one!</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  {['Tournament', 'Status', 'Dates', 'Fee', 'Registrations', 'Published', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tournaments.map((t) => {
                  const status = getTournamentStatus(t.start_date, t.end_date);
                  return (
                    <tr key={t.id} className="hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3 font-semibold text-foreground max-w-[200px]">
                        <p className="truncate">{t.name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{t.organizer_name}</p>
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={status} /></td>
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(t.start_date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                      </td>
                      <td className="px-4 py-3 text-xs">{t.entry_fee === 0 ? 'Free' : `₹${t.entry_fee}`}</td>
                      <td className="px-4 py-3 text-xs font-bold">
                        {t.registration_count ?? 0}
                        {t.max_participants && <span className="text-muted-foreground font-normal"> / {t.max_participants}</span>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-bold uppercase ${t.is_published ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {t.is_published ? '● Live' : '○ Draft'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link to={`/admin/tournaments/${t.id}/edit`} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Edit">
                            <Edit size={14} />
                          </Link>
                          <Link to={`/admin/tournaments/${t.id}/registrations`} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-blue-600 transition-colors" title="Registrations">
                            <Users size={14} />
                          </Link>
                          <button
                            onClick={() => handleDelete(t.id, t.name)}
                            disabled={deletingId === t.id}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500 transition-colors disabled:opacity-50"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color = 'text-foreground' }: { label: string; value: string | number; icon: string; color?: string }) {
  return (
    <div className="p-4 rounded-2xl border border-border bg-white shadow-sm">
      <p className="text-lg mb-0.5">{icon}</p>
      <p className={`text-xl font-black ${color}`}>{value}</p>
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
    </div>
  );
}
