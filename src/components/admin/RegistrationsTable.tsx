import { useState } from 'react';
import { toast } from 'sonner';
import { Download, Loader2 } from 'lucide-react';
import type { TournamentRegistration } from '@/lib/supabase';
import { getCategoryColor } from '@/lib/categories';
import * as XLSX from 'xlsx';

interface Props {
  registrations: TournamentRegistration[];
  tournamentName: string;
}

export function RegistrationsTable({ registrations, tournamentName }: Props) {
  const [exporting, setExporting] = useState(false);

  const exportCSV = () => {
    const headers = ['ID', 'Name', 'Age', 'Mobile', 'Email', 'Lichess ID', 'Username', 'Rating', 'Category', 'Registered At'];
    const rows = registrations.map((r) => [
      r.id, r.student_name, r.age, r.mobile, r.email,
      r.lichess_id, r.lichess_username ?? '', r.lichess_rating ?? '',
      r.category, new Date(r.registered_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    ]);
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${v}"`).join(',')).join('\n');
    download(csv, `${tournamentName}-registrations.csv`, 'text/csv');
    toast.success('CSV exported');
  };

  const exportExcel = () => {
    setExporting(true);
    try {
      const ws = XLSX.utils.aoa_to_sheet([
        ['ID', 'Name', 'Age', 'Mobile', 'Email', 'Lichess ID', 'Username', 'Rating', 'Category', 'Registered At'],
        ...registrations.map((r) => [
          r.id, r.student_name, r.age, r.mobile, r.email,
          r.lichess_id, r.lichess_username ?? '', r.lichess_rating ?? '',
          r.category, new Date(r.registered_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        ]),
      ]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Registrations');
      XLSX.writeFile(wb, `${tournamentName}-registrations.xlsx`);
      toast.success('Excel exported');
    } catch (e) {
      toast.error('Export failed');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">
          {registrations.length} registration{registrations.length !== 1 ? 's' : ''}
        </p>
        <div className="flex gap-2">
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-bold uppercase tracking-wide hover:bg-muted transition-colors"
          >
            <Download size={12} /> CSV
          </button>
          <button
            onClick={exportExcel}
            disabled={exporting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold uppercase tracking-wide hover:bg-emerald-700 transition-colors disabled:opacity-50"
          >
            {exporting ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />}
            Excel
          </button>
        </div>
      </div>

      {registrations.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          <span className="text-4xl">♟</span>
          <p className="mt-2 text-sm">No registrations yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                {['Name', 'Age', 'Email', 'Mobile', 'Lichess ID', 'Rating', 'Category', 'Registered At'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {registrations.map((r) => (
                <tr key={r.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground whitespace-nowrap">{r.student_name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{r.age}</td>
                  <td className="px-4 py-3 text-muted-foreground truncate max-w-[160px]">{r.email}</td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{r.mobile}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{r.lichess_id}</td>
                  <td className="px-4 py-3 text-muted-foreground font-bold">{r.lichess_rating ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${getCategoryColor(r.category)}`}>
                      {r.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap text-xs">
                    {new Date(r.registered_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function download(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
}
