import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchTournament } from '@/lib/tournaments';
import { getTournamentStatus } from '@/lib/supabase';
import { StatusBadge } from '@/components/tournaments/StatusBadge';
import { TournamentCountdown } from '@/components/tournaments/TournamentCountdown';
import { ShareModal } from '@/components/tournaments/ShareModal';
import { VerifyRegistrationModal } from '@/components/tournaments/VerifyRegistrationModal';
import { getCategoryColor } from '@/lib/categories';
import {
  Calendar, Clock, Users, IndianRupee, Phone, Mail,
  ExternalLink, Share2, ChevronLeft, Loader2, MessageCircle
} from 'lucide-react';
import { Nav } from '@/components/site/Nav';
import { Footer } from '@/components/site/Footer';
import QRCode from 'qrcode';

export default function TournamentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [showShare, setShowShare] = useState(false);
  const [qrUrl, setQrUrl] = useState('');
  const [showVerify, setShowVerify] = useState(false);
  const [verifyCategory, setVerifyCategory] = useState<string>('');
  const [refreshCount, setRefreshCount] = useState(0);

  const { data: tournament, isLoading, error } = useQuery({
    queryKey: ['tournament', id],
    queryFn: () => fetchTournament(id!),
    enabled: !!id,
  });

  useEffect(() => {
    if (!id) return;
    const pageUrl = `${window.location.origin}/tournaments/${id}`;
    QRCode.toDataURL(pageUrl, { width: 180, margin: 1 }).then(setQrUrl).catch(() => { });
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-muted-foreground" size={28} />
      </div>
    );
  }

  if (error || !tournament) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <span className="text-5xl">♟</span>
        <h2 className="text-xl font-bold">Tournament not found</h2>
        <Link to="/tournaments" className="text-sm text-brand-coral underline">Back to tournaments</Link>
      </div>
    );
  }

  const t = tournament;
  const status = getTournamentStatus(t.start_date, t.end_date);
  const deadlinePassed = t.registration_deadline ? new Date() > new Date(t.registration_deadline) : false;
  const isFull = t.max_participants != null && (t.registration_count ?? 0) >= t.max_participants;
  const canRegister = !deadlinePassed && !isFull && status !== 'completed';
  const fillPct = t.max_participants ? Math.min(100, Math.round(((t.registration_count ?? 0) / t.max_participants) * 100)) : null;

  const downloadQR = () => {
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = `${t.name}-qr.png`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Nav />
      {/* Banner */}
      <div className="relative w-full h-[400px] sm:h-[450px] bg-gradient-to-br from-gray-900 to-gray-700 overflow-hidden pt-20">
        {t.banner_url ? (
          <img src={t.banner_url} alt={t.name} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 w-full h-full flex items-center justify-center">
            <span className="text-8xl opacity-10 select-none">♟</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <StatusBadge status={status} />
            <h1 className="mt-2 text-2xl sm:text-3xl font-black text-white leading-tight drop-shadow-lg">{t.name}</h1>
          </div>
          <button
            onClick={() => setShowShare(true)}
            className="self-start sm:self-auto flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/20 backdrop-blur text-white text-xs font-bold hover:bg-white/30 transition-colors"
          >
            <Share2 size={12} /> Share
          </button>
        </div>
      </div>

      {/* Back */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-4">
        <Link to="/tournaments" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
          <ChevronLeft size={14} /> Back to Tournaments
        </Link>
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 grid lg:grid-cols-3 gap-8">
        {/* Main */}
        <div className="lg:col-span-2 space-y-8">
          {/* Meta */}
          <div className="grid sm:grid-cols-2 gap-4 p-6 rounded-[2rem] border border-border bg-surface/30">
            <MetaItem icon={<Calendar size={16} />} label="Date">
              {new Date(t.start_date).toLocaleDateString('en-IN', { dateStyle: 'long' })}
              {t.end_date !== t.start_date && ` – ${new Date(t.end_date).toLocaleDateString('en-IN', { dateStyle: 'long' })}`}
            </MetaItem>
            {t.start_time && <MetaItem icon={<Clock size={16} />} label="Start Time">{t.start_time}</MetaItem>}
            <MetaItem icon={<IndianRupee size={16} />} label="Entry Fee">
              {t.entry_fee === 0 ? 'Free' : `₹${t.entry_fee}`}
            </MetaItem>
            <MetaItem icon={<Users size={16} />} label="Organizer">{t.organizer_name}</MetaItem>
            {t.registration_deadline && (
              <MetaItem icon={<Clock size={16} />} label="Registration Deadline">
                {new Date(t.registration_deadline).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })}
              </MetaItem>
            )}
          </div>

          {/* Description */}
          {t.description && (
            <div>
              <h2 className="text-lg font-bold text-foreground mb-3">About This Tournament</h2>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{t.description}</p>
            </div>
          )}

          {/* Categories */}
          {t.categories && t.categories.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-foreground mb-3">Categories</h2>
              <div className="grid sm:grid-cols-3 gap-3">
                {t.categories.map((c) => {
                  const isRegistered = localStorage.getItem(`icw_registered_${t.id}_${c.category}`) === 'true';
                  const hasLink = !!c.tournament_link;
                  
                  const handleCardClick = () => {
                    if (hasLink && !isRegistered) {
                      setVerifyCategory(c.category);
                      setShowVerify(true);
                    }
                  };

                  return (
                    <div
                      key={c.id}
                      onClick={handleCardClick}
                      className={`p-4 rounded-2xl border ${getCategoryColor(c.category)} flex flex-col gap-2 transition-all ${
                        hasLink && !isRegistered 
                          ? 'cursor-pointer hover:shadow-md hover:scale-[1.01] active:scale-95' 
                          : ''
                      }`}
                    >
                      <span className="text-xs font-black uppercase tracking-widest">{c.category}</span>
                      {hasLink ? (
                        isRegistered ? (
                          <a
                            href={c.tournament_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-xs font-bold text-brand-coral hover:underline"
                          >
                            🔗 Join Lichess Tournament ↗
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-muted-foreground">
                            🔒 Link provided after registration
                          </span>
                        )
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Registration Fill */}
          {fillPct !== null && (
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-2">
                <span className="flex items-center gap-1"><Users size={12} /> {t.registration_count ?? 0} registered</span>
                <span>{t.max_participants} spots</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${fillPct >= 90 ? 'bg-red-500' : 'bg-brand-coral'}`}
                  style={{ width: `${fillPct}%` }}
                />
              </div>
              {isFull && <p className="text-xs text-red-500 font-bold mt-1">Tournament is full</p>}
            </div>
          )}

          {/* Countdown */}
          {status === 'upcoming' && (
            <div className="p-6 rounded-[2rem] border border-border bg-surface/30">
              <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-3">Starts In</p>
              <TournamentCountdown startDate={t.start_date} />
            </div>
          )}

          {/* Terms */}
          {t.terms_and_conditions && (
            <div>
              <h2 className="text-lg font-bold text-foreground mb-3">Terms & Conditions</h2>
              <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">{t.terms_and_conditions}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Register CTA */}
          <div className="p-6 rounded-[2rem] border border-border bg-white shadow-sm space-y-4">
            {(() => {
              const registeredCats = t.categories?.filter(
                (c) => localStorage.getItem(`icw_registered_${t.id}_${c.category}`) === 'true'
              ) ?? [];
              const hasAnyRegistered = registeredCats.length > 0;

              return (
                <>
                  {hasAnyRegistered && (
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-emerald-600 mb-3">Your Registrations</p>
                      {registeredCats.map((c) => (
                        <a
                          key={c.id}
                          href={c.tournament_link || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block w-full text-center py-2.5 mb-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-emerald-500 hover:bg-emerald-600 text-white transition-colors"
                        >
                          Play in {c.category} ↗
                        </a>
                      ))}
                    </div>
                  )}

                  {canRegister ? (
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-3">
                        {hasAnyRegistered ? 'Register Another Category' : 'Registration Open'}
                      </p>
                      {t.categories
                        ?.filter((c) => !registeredCats.some((rc) => rc.id === c.id))
                        .map((c) => (
                          <Link
                            key={c.id}
                            to={`/tournaments/${t.id}/register?category=${c.category}`}
                            className="block w-full text-center py-2.5 mb-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-opacity hover:opacity-80 bg-cta-gradient text-white"
                          >
                            Register as {c.category}
                          </Link>
                        ))}
                    </div>
                  ) : (
                    !hasAnyRegistered && (
                      <div className="text-center py-3">
                        <span className="text-2xl">🔒</span>
                        <p className="text-sm font-bold text-muted-foreground mt-2">
                          {status === 'completed' ? 'Tournament Completed' : isFull ? 'Tournament Full' : 'Registration Closed'}
                        </p>
                      </div>
                    )
                  )}

                  {fillPct !== null && (
                    <div className="pt-3 border-t border-border/60">
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1.5 font-bold uppercase tracking-wider">
                        <span>Progress ({t.registration_count ?? 0} filled)</span>
                        <span>{t.max_participants} spots</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${fillPct >= 90 ? 'bg-red-500' : 'bg-brand-coral'}`}
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                      {isFull && <p className="text-[10px] text-red-500 font-bold mt-1 uppercase tracking-wider">Tournament is full</p>}
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          {/* Contact */}
          {(t.contact_number || t.whatsapp_number || t.email) && (
            <div className="p-5 rounded-[2rem] border border-border bg-white shadow-sm space-y-3">
              <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Contact</p>
              {t.contact_number && (
                <a href={`tel:${t.contact_number}`} className="flex items-center gap-2 text-sm text-foreground hover:text-brand-coral transition-colors">
                  <Phone size={14} /> {t.contact_number}
                </a>
              )}
              {t.whatsapp_number && (
                <a href={`https://wa.me/${t.whatsapp_number.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-foreground hover:text-emerald-600 transition-colors">
                  <MessageCircle size={14} /> WhatsApp
                </a>
              )}
              {t.email && (
                <a href={`mailto:${t.email}`} className="flex items-center gap-2 text-sm text-foreground hover:text-brand-coral transition-colors">
                  <Mail size={14} /> {t.email}
                </a>
              )}
            </div>
          )}

          {/* QR Code */}
          {qrUrl && (
            <div className="p-5 rounded-[2rem] border border-border bg-white shadow-sm flex flex-col items-center gap-3">
              <p className="text-xs font-black uppercase tracking-widest text-muted-foreground self-start">Share QR Code</p>
              <img src={qrUrl} alt="QR Code" className="w-36 h-36" />
              <button onClick={downloadQR} className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground underline">
                Download PNG
              </button>
            </div>
          )}
        </div>
      </div>

      <ShareModal tournament={showShare ? t : null} onClose={() => setShowShare(false)} />

      <VerifyRegistrationModal
        isOpen={showVerify}
        onClose={() => setShowVerify(false)}
        tournamentId={t.id}
        tournamentName={t.name}
        category={verifyCategory}
        onVerified={() => setRefreshCount((prev) => prev + 1)}
      />

      <div className="mt-auto">
        <Footer />
      </div>
    </div>
  );
}

function MetaItem({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-2.5 items-start">
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold text-foreground">{children}</p>
      </div>
    </div>
  );
}
