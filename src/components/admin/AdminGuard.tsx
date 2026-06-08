import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Loader2, Lock, AlertTriangle, ExternalLink } from 'lucide-react';

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setAuthed(true);
      } else {
        navigate('/admin/login', { replace: true });
      }
      setChecking(false);
    });
  }, [navigate]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-muted-foreground" size={24} />
      </div>
    );
  }

  if (!authed) return null;
  return <>{children}</>;
}

// ─── Admin Login Page ─────────────────────────────────────────────────────────

const isSupabaseConfigured =
  !!import.meta.env.VITE_SUPABASE_URL &&
  !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');

export function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // If already logged in, skip straight to dashboard
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate('/admin/tournaments', { replace: true });
    });
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) return;
    setLoading(true);
    setError('');
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) {
        setError('Invalid credentials. Please try again.');
      } else {
        navigate('/admin/tournaments', { replace: true });
      }
    } catch {
      setError('Connection failed. Check your Supabase configuration.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-4">

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-foreground rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock className="text-background" size={20} />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Admin Access</h1>
          <p className="text-sm text-muted-foreground mt-1">Imperial Chess World — Tournament Panel</p>
        </div>

        {/* Supabase not configured banner */}
        {!isSupabaseConfigured && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-3">
            <div className="flex gap-2 items-start">
              <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-black text-amber-800 uppercase tracking-widest mb-1">Supabase Not Connected</p>
                <p className="text-xs text-amber-700 leading-relaxed">
                  Create a <code className="bg-amber-100 px-1 rounded">.env</code> file in the project root:
                </p>
              </div>
            </div>
            <pre className="text-[10px] bg-amber-100 rounded-xl p-3 text-amber-900 overflow-x-auto leading-relaxed whitespace-pre-wrap">{`VITE_SUPABASE_URL=https://xxxx.supabase.co\nVITE_SUPABASE_ANON_KEY=your-anon-key`}</pre>
            <p className="text-[10px] text-amber-700">
              Get these from your{' '}
              <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer"
                className="underline font-bold inline-flex items-center gap-0.5">
                Supabase Dashboard <ExternalLink size={9} />
              </a>
              {' '}→ Project Settings → API. Then restart <code className="bg-amber-100 px-1 rounded">npm run dev</code>.
            </p>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4 bg-white border border-border rounded-[2rem] p-6 shadow-sm">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-foreground">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={!isSupabaseConfigured}
              placeholder="admin@imperialchess.com"
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-40 disabled:cursor-not-allowed"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-foreground">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={!isSupabaseConfigured}
              placeholder="••••••••"
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-40 disabled:cursor-not-allowed"
            />
          </div>

          {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

          <button
            type="submit"
            disabled={loading || !isSupabaseConfigured}
            className="w-full py-3 rounded-xl bg-foreground text-background font-bold text-sm uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:opacity-80 transition-opacity"
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            {!isSupabaseConfigured ? 'Configure Supabase First' : loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-[10px] text-muted-foreground">
          Need to set up the database?{' '}
          <a href="https://github.com/ayushsingh386/chess-academy-redux/blob/main/supabase-schema.sql"
            target="_blank" rel="noopener noreferrer" className="underline">
            View schema SQL ↗
          </a>
        </p>
      </div>
    </div>
  );
}
