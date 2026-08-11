import { useState, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Loader2, Upload, X, Plus } from 'lucide-react';
import { createTournament, updateTournament, upsertCategories, uploadTournamentImage } from '@/lib/tournaments';
import type { Tournament, TournamentCategory } from '@/lib/supabase';
import { getCategoryColor } from '@/lib/categories';

const CATEGORIES: TournamentCategory[] = ['Beginner', 'Intermediate', 'Advanced'];

export const tournamentFormSchema = z.object({
  name: z.string().min(3, 'Tournament name is required'),
  description: z.string().optional(),
  organizer_name: z.string().min(2, 'Organizer name is required'),
  contact_number: z.string().optional(),
  whatsapp_number: z.string().optional(),
  email: z.string().email('Valid email required').optional().or(z.literal('')),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  start_time: z.string().optional(),
  registration_deadline: z.string().optional(),
  entry_fee: z.coerce.number().min(0).default(0),
  max_participants: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : val),
    z.coerce.number().min(1).optional()
  ),
  terms_and_conditions: z.string().optional(),
  is_published: z.boolean().default(false),
});

type FormValues = z.infer<typeof tournamentFormSchema>;

interface CategoryEntry {
  category: TournamentCategory;
  tournament_link: string;
}

interface Props {
  tournament?: Tournament;
  onSuccess: (t: Tournament) => void;
}

export function TournamentForm({ tournament, onSuccess }: Props) {
  const isEdit = !!tournament;
  const [saving, setSaving] = useState(false);
  const [thumbnailUrl, setThumbnailUrl] = useState(tournament?.thumbnail_url ?? '');
  const [bannerUrl, setBannerUrl] = useState(tournament?.banner_url ?? '');
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [selectedCats, setSelectedCats] = useState<CategoryEntry[]>(
    tournament?.categories?.map((c) => ({ category: c.category, tournament_link: c.tournament_link ?? '' })) ?? []
  );
  const thumbRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(tournamentFormSchema),
    defaultValues: {
      name: tournament?.name ?? '',
      description: tournament?.description ?? '',
      organizer_name: tournament?.organizer_name ?? '',
      contact_number: tournament?.contact_number ?? '',
      whatsapp_number: tournament?.whatsapp_number ?? '',
      email: tournament?.email ?? '',
      start_date: tournament?.start_date ?? '',
      end_date: tournament?.end_date ?? '',
      start_time: tournament?.start_time ?? '',
      registration_deadline: tournament?.registration_deadline?.slice(0, 16) ?? '',
      entry_fee: tournament?.entry_fee ?? 0,
      max_participants: tournament?.max_participants ?? undefined,
      terms_and_conditions: tournament?.terms_and_conditions ?? '',
      is_published: tournament?.is_published ?? false,
    },
  });

  const handleImageUpload = async (file: File, type: 'thumbnail' | 'banner') => {
    const setter = type === 'thumbnail' ? setThumbnailUrl : setBannerUrl;
    const loadingSetter = type === 'thumbnail' ? setUploadingThumb : setUploadingBanner;
    loadingSetter(true);
    try {
      const url = await uploadTournamentImage(file, type);
      setter(url);
      toast.success(`${type === 'thumbnail' ? 'Thumbnail' : 'Banner'} uploaded`);
    } catch (e: any) {
      toast.error(`Upload failed: ${e.message}`);
    } finally {
      loadingSetter(false);
    }
  };

  const toggleCategory = (cat: TournamentCategory) => {
    setSelectedCats((prev) =>
      prev.find((c) => c.category === cat)
        ? prev.filter((c) => c.category !== cat)
        : [...prev, { category: cat, tournament_link: '' }]
    );
  };

  const updateCategoryLink = (cat: TournamentCategory, link: string) => {
    setSelectedCats((prev) => prev.map((c) => c.category === cat ? { ...c, tournament_link: link } : c));
  };

  const onSubmit = async (values: FormValues, publish?: boolean) => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        max_participants: values.max_participants ?? null,
        thumbnail_url: thumbnailUrl || null,
        banner_url: bannerUrl || null,
        is_published: publish ?? values.is_published,
        registration_deadline: values.registration_deadline ? new Date(values.registration_deadline).toISOString() : null,
      };

      let saved: Tournament;
      if (isEdit && tournament) {
        saved = await updateTournament(tournament.id, payload);
      } else {
        saved = await createTournament(payload);
      }

      await upsertCategories(
        saved.id,
        selectedCats.map((c) => ({ category: c.category, tournament_link: c.tournament_link || null }))
      );

      toast.success(isEdit ? 'Tournament updated!' : 'Tournament created!');
      onSuccess(saved);
    } catch (e: any) {
      toast.error(e.message ?? 'Failed to save tournament');
    } finally {
      setSaving(false);
    }
  };

  const inputCls = 'w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-all';

  return (
    <form onSubmit={handleSubmit((v) => onSubmit(v))} className="space-y-6">
      {/* Basic Info */}
      <Section title="Basic Information">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Tournament Name" error={errors.name?.message} colSpan>
            <input {...register('name')} placeholder="e.g. Winter Cup 2025" className={inputCls} />
          </Field>
          <Field label="Organizer Name" error={errors.organizer_name?.message}>
            <input {...register('organizer_name')} placeholder="e.g. Imperial Chess World" className={inputCls} />
          </Field>
          <Field label="Contact Number">
            <input {...register('contact_number')} type="tel" placeholder="+91 98765 43210" className={inputCls} />
          </Field>
          <Field label="WhatsApp Number">
            <input {...register('whatsapp_number')} type="tel" placeholder="+91 98765 43210" className={inputCls} />
          </Field>
          <Field label="Email" error={errors.email?.message}>
            <input {...register('email')} type="email" placeholder="info@imperial.com" className={inputCls} />
          </Field>
        </div>
        <Field label="Description">
          <textarea {...register('description')} rows={4} placeholder="Describe the tournament…" className={inputCls} />
        </Field>
      </Section>

      {/* Dates */}
      <Section title="Dates & Time">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Start Date" error={errors.start_date?.message}>
            <input {...register('start_date')} type="date" className={inputCls} />
          </Field>
          <Field label="End Date" error={errors.end_date?.message}>
            <input {...register('end_date')} type="date" className={inputCls} />
          </Field>
          <Field label="Start Time">
            <input {...register('start_time')} type="time" className={inputCls} />
          </Field>
          <Field label="Registration Deadline">
            <input {...register('registration_deadline')} type="datetime-local" className={inputCls} />
          </Field>
        </div>
      </Section>

      {/* Pricing & Capacity */}
      <Section title="Pricing & Capacity">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Entry Fee (₹)" error={errors.entry_fee?.message}>
            <input {...register('entry_fee')} type="number" min={0} placeholder="0 = Free" className={inputCls} />
          </Field>
          <Field label="Maximum Participants" error={errors.max_participants?.message}>
            <input {...register('max_participants')} type="number" min={1} placeholder="Leave blank for unlimited" className={inputCls} />
          </Field>
        </div>
      </Section>

      {/* Categories */}
      <Section title="Categories">
        <div className="space-y-3">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCats.some((c) => c.category === cat);
            const entry = selectedCats.find((c) => c.category === cat);
            return (
              <div key={cat}>
                <button
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold transition-all ${isSelected ? getCategoryColor(cat) : 'border-border text-muted-foreground hover:border-foreground'}`}
                >
                  {isSelected ? <X size={10} /> : <Plus size={10} />}
                  {cat}
                </button>
                {isSelected && (
                  <input
                    type="url"
                    placeholder={`Lichess tournament link for ${cat}`}
                    value={entry?.tournament_link ?? ''}
                    onChange={(e) => updateCategoryLink(cat, e.target.value)}
                    className={`${inputCls} mt-2`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </Section>

      {/* Images */}
      <Section title="Images">
        <div className="grid sm:grid-cols-2 gap-4">
          <ImageUpload
            label="Thumbnail (600×400)"
            url={thumbnailUrl}
            uploading={uploadingThumb}
            inputRef={thumbRef}
            onClear={() => setThumbnailUrl('')}
            onFileChange={(f) => handleImageUpload(f, 'thumbnail')}
          />
          <ImageUpload
            label="Banner (1200×400)"
            url={bannerUrl}
            uploading={uploadingBanner}
            inputRef={bannerRef}
            onClear={() => setBannerUrl('')}
            onFileChange={(f) => handleImageUpload(f, 'banner')}
          />
        </div>
      </Section>

      {/* Terms */}
      <Section title="Terms & Conditions">
        <textarea {...register('terms_and_conditions')} rows={5} placeholder="Enter terms and conditions…" className={inputCls} />
      </Section>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="button"
          onClick={handleSubmit((v) => onSubmit(v, false))}
          disabled={saving}
          className="flex-1 py-3 rounded-xl border border-border text-foreground font-bold text-sm uppercase tracking-wider disabled:opacity-50 hover:bg-muted transition-colors flex items-center justify-center gap-2"
        >
          {saving && <Loader2 size={14} className="animate-spin" />}
          Save Draft
        </button>
        <button
          type="button"
          onClick={handleSubmit((v) => onSubmit(v, true))}
          disabled={saving}
          className="flex-1 py-3 rounded-xl bg-cta-gradient text-white font-bold text-sm uppercase tracking-wider disabled:opacity-50 hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        >
          {saving && <Loader2 size={14} className="animate-spin" />}
          Publish Tournament
        </button>
      </div>
    </form>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground border-b border-border pb-2">{title}</h3>
      {children}
    </div>
  );
}

function Field({ label, error, colSpan, children }: { label: string; error?: string; colSpan?: boolean; children: React.ReactNode }) {
  return (
    <div className={`space-y-1.5 ${colSpan ? 'sm:col-span-2' : ''}`}>
      <label className="text-xs font-semibold uppercase tracking-wide text-foreground">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

function ImageUpload({ label, url, uploading, inputRef, onClear, onFileChange }: {
  label: string;
  url: string;
  uploading: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onClear: () => void;
  onFileChange: (f: File) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold uppercase tracking-wide text-foreground">{label}</label>
      {url ? (
        <div className="relative rounded-xl overflow-hidden border border-border">
          <img src={url} alt="preview" className="w-full h-32 object-cover" />
          <button type="button" onClick={onClear} className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600">
            <X size={12} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full h-32 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-foreground hover:text-foreground transition-colors"
        >
          {uploading ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
          <span className="text-xs font-medium">{uploading ? 'Uploading…' : 'Click to upload'}</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFileChange(f); }}
      />
    </div>
  );
}
