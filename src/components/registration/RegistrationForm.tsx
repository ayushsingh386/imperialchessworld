import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { fetchLichessUser, getPrimaryRating } from '@/lib/lichess';
import { getRatingCategory, getCategoryColor, isEligible } from '@/lib/categories';
import { registerForTournament } from '@/lib/tournaments';
import type { Tournament, TournamentCategory } from '@/lib/supabase';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';

const schema = z.object({
  student_name: z.string().min(2, 'Name must be at least 2 characters'),
  age: z.coerce.number().min(5, 'Age must be at least 5').max(100, 'Invalid age'),
  mobile: z.string().min(10, 'Enter a valid mobile number').max(15),
  email: z.string().email('Enter a valid email'),
  lichess_id: z.string().min(2, 'Enter your Lichess username'),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  tournament: Tournament;
  category: TournamentCategory;
  categoryLink?: string | null;
}

type LichessState = 'idle' | 'loading' | 'found' | 'error';

export function RegistrationForm({ tournament, category, categoryLink }: Props) {
  const [lichessState, setLichessState] = useState<LichessState>('idle');
  const [lichessError, setLichessError] = useState('');
  const [lichessUsername, setLichessUsername] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  const [detectedCategory, setDetectedCategory] = useState<TournamentCategory | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { register, handleSubmit, getValues, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const lookupLichess = async (id: string) => {
    if (!id || id.length < 2) return;
    setLichessState('loading');
    setLichessError('');
    try {
      const user = await fetchLichessUser(id);
      const r = getPrimaryRating(user);
      const cat = getRatingCategory(r);
      setLichessUsername(user.username);
      setRating(r);
      setDetectedCategory(cat);
      setLichessState('found');
    } catch (e: any) {
      setLichessState('error');
      setLichessError(e.message ?? 'Could not fetch Lichess profile');
      setRating(null);
      setDetectedCategory(null);
    }
  };

  const handleLichessBlur = () => {
    const id = getValues('lichess_id');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => lookupLichess(id), 300);
  };

  const eligible = rating !== null && isEligible(rating, category);

  const onSubmit = async (values: FormValues) => {
    if (!eligible) return;
    setSubmitting(true);
    try {
      await registerForTournament({
        tournament_id: tournament.id,
        category,
        student_name: values.student_name,
        age: values.age,
        mobile: values.mobile,
        email: values.email,
        lichess_id: values.lichess_id,
        lichess_username: lichessUsername || null,
        lichess_rating: rating,
      });
      localStorage.setItem(`icw_registered_${tournament.id}_${category}`, 'true');
      setSubmitted(true);
      toast.success('Registration successful! Check your email for confirmation.');
    } catch (e: any) {
      toast.error(e.message ?? 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const fillPct = tournament.max_participants
      ? Math.min(100, Math.round(((tournament.registration_count ?? 0) / tournament.max_participants) * 100))
      : null;

    return (
      <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
          <CheckCircle className="text-emerald-600" size={32} />
        </div>
        <h3 className="text-2xl font-bold text-foreground">You're registered!</h3>
        <p className="text-muted-foreground max-w-sm">
          Your spot in <strong>{tournament.name}</strong> ({category}) has been confirmed.
          A confirmation email will be sent to you shortly.
        </p>
        <div className="mt-4 p-4 rounded-2xl bg-muted text-left w-full max-w-sm space-y-1 text-sm">
          <p><strong>Name:</strong> {getValues('student_name')}</p>
          <p><strong>Lichess:</strong> {lichessUsername}</p>
          <p><strong>Rating:</strong> {rating}</p>
          <p><strong>Category:</strong> {category}</p>
        </div>

        {fillPct !== null && (
          <div className="w-full max-w-sm p-4 border border-border rounded-2xl bg-surface/50 text-left mt-2">
            <div className="flex justify-between text-xs text-muted-foreground mb-1.5 font-bold uppercase tracking-wider">
              <span>Capacity</span>
              <span>{tournament.max_participants} spots</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${fillPct >= 90 ? 'bg-red-500' : 'bg-brand-coral'}`}
                style={{ width: `${fillPct}%` }}
              />
            </div>
            <p className="text-[10px] text-muted-foreground mt-1.5 text-center uppercase tracking-widest font-bold">
              {tournament.registration_count ?? 0} spots filled
            </p>
          </div>
        )}
        
        {categoryLink && (
          <div className="mt-4 w-full max-w-sm">
            <a 
              href={categoryLink} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center justify-center gap-2 w-full py-4 rounded-xl bg-foreground text-background font-black text-sm uppercase tracking-wider hover:opacity-90 transition-opacity shadow-lg"
            >
              Join Lichess Tournament ↗
            </a>
            <p className="text-[10px] text-muted-foreground mt-2 text-center uppercase tracking-widest font-bold">
              Click above to join immediately
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Student Name */}
      <Field label="Student Name" error={errors.student_name?.message}>
        <input {...register('student_name')} placeholder="Full name" className={inputCls} />
      </Field>

      {/* Age */}
      <Field label="Age" error={errors.age?.message}>
        <input {...register('age')} type="number" placeholder="e.g. 14" className={inputCls} />
      </Field>

      {/* Mobile */}
      <Field label="Mobile Number" error={errors.mobile?.message}>
        <input {...register('mobile')} type="tel" placeholder="+91 98765 43210" className={inputCls} />
      </Field>

      {/* Email */}
      <Field label="Email" error={errors.email?.message}>
        <input {...register('email')} type="email" placeholder="you@email.com" className={inputCls} />
      </Field>

      {/* Lichess ID */}
      <Field label="Lichess Username" error={errors.lichess_id?.message} hint="We'll auto-fetch your rating">
        <div className="relative">
          <input
            {...register('lichess_id')}
            placeholder="e.g. magnus"
            className={inputCls}
            onBlur={handleLichessBlur}
            autoComplete="off"
          />
          {lichessState === 'loading' && (
            <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-muted-foreground" />
          )}
          {lichessState === 'found' && (
            <CheckCircle size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" />
          )}
          {lichessState === 'error' && (
            <AlertCircle size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" />
          )}
        </div>
        {lichessState === 'error' && (
          <p className="text-xs text-red-500 mt-1">{lichessError}</p>
        )}
      </Field>

      {/* Auto-filled rating + category */}
      {lichessState === 'found' && rating !== null && (
        <div className="grid grid-cols-2 gap-4">
          <Field label="Current Rating (Lichess Rapid)">
            <input value={rating} disabled className={`${inputCls} opacity-60 cursor-not-allowed`} />
          </Field>
          <Field label="Your Category">
            <div className={`px-3 py-2.5 rounded-xl border text-sm font-bold ${detectedCategory ? getCategoryColor(detectedCategory) : 'bg-muted'}`}>
              {detectedCategory}
            </div>
          </Field>
        </div>
      )}

      {/* Eligibility warning */}
      {lichessState === 'found' && !eligible && (
        <div className="flex gap-2 items-start p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>You are not eligible for the <strong>{category}</strong> category based on your current Lichess rating ({rating}). Your category is <strong>{detectedCategory}</strong>.</span>
        </div>
      )}

      {lichessState === 'found' && eligible && (
        <div className="flex gap-2 items-center p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
          <CheckCircle size={16} className="shrink-0" />
          <span>You're eligible for the <strong>{category}</strong> category!</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || !eligible || lichessState !== 'found'}
        className="w-full py-3 rounded-xl bg-cta-gradient text-white font-bold text-sm uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
      >
        {submitting && <Loader2 size={16} className="animate-spin" />}
        {submitting ? 'Registering…' : 'Confirm Registration'}
      </button>

      <p className="text-center text-[11px] text-muted-foreground">
        By registering you agree to the tournament terms and conditions.
      </p>
    </form>
  );
}

const inputCls = 'w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all';

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-foreground uppercase tracking-wide">
        {label}
        {hint && <span className="ml-1 text-muted-foreground normal-case font-normal">· {hint}</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
