import { useState } from 'react';
import { X, Loader2, CheckCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

interface VerifyRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
  tournamentName: string;
  category: string;
  onVerified: () => void;
}

export function VerifyRegistrationModal({
  isOpen,
  onClose,
  tournamentId,
  tournamentName,
  category,
  onVerified,
}: VerifyRegistrationModalProps) {
  const [lichessId, setLichessId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lichessId.trim()) return;

    setLoading(true);
    setError('');

    try {
      const { data: isRegistered, error: rpcError } = await supabase.rpc('verify_registration', {
        p_tournament_id: tournamentId,
        p_category: category,
        p_lichess_id: lichessId.trim(),
      });

      if (rpcError) throw rpcError;

      if (isRegistered) {
        localStorage.setItem(`icw_registered_${tournamentId}_${category}`, 'true');
        setSuccess(true);
        toast.success('Registration verified successfully!');
        setTimeout(() => {
          onVerified();
          onClose();
          setSuccess(false);
          setLichessId('');
        }, 1500);
      } else {
        setError(`No registration found for Lichess username "${lichessId}" in the ${category} category.`);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message ?? 'Failed to verify registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-sm p-6 z-10 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-foreground">Verify Registration</h3>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-muted transition-colors" disabled={loading}>
            <X size={16} />
          </button>
        </div>

        {success ? (
          <div className="flex flex-col items-center justify-center py-6 text-center gap-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle className="text-emerald-600 animate-bounce" size={24} />
            </div>
            <h4 className="text-base font-bold text-foreground">Registration Confirmed!</h4>
            <p className="text-xs text-muted-foreground">Unlocking tournament links...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Enter the Lichess Username used during registration for <strong>{tournamentName}</strong> ({category}) to unlock the join link.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-foreground">Lichess Username</label>
              <input
                type="text"
                required
                value={lichessId}
                onChange={(e) => setLichessId(e.target.value)}
                disabled={loading}
                placeholder="e.g. magnus"
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                autoComplete="off"
              />
            </div>

            {error && (
              <p className="text-xs text-red-500 font-medium bg-red-50 border border-red-100 p-2.5 rounded-xl">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !lichessId.trim()}
              className="w-full py-3 rounded-xl bg-cta-gradient text-white font-bold text-xs uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-md"
            >
              {loading && <Loader2 size={14} className="animate-spin" />}
              {loading ? 'Verifying…' : 'Verify & Unlock'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
