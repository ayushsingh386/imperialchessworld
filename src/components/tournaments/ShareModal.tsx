import { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';
import type { Tournament } from '@/lib/supabase';

interface ShareModalProps {
  tournament: Tournament | null;
  onClose: () => void;
}

function buildShareText(t: Tournament): string {
  const cats = t.categories?.map((c) => c.category).join(', ') ?? '';
  const fee = t.entry_fee === 0 ? 'Free' : `₹${t.entry_fee}`;
  const url = `${window.location.origin}/tournaments/${t.id}`;
  return `♟ ${t.name}\n📅 ${t.start_date}${t.end_date !== t.start_date ? ` – ${t.end_date}` : ''}\n${t.start_time ? `⏰ ${t.start_time}\n` : ''}🏆 ${cats}\n💰 Entry Fee: ${fee}\n🔗 Register: ${url}\n\nJoin Imperial Chess World's tournament!`;
}

const PLATFORMS = [
  {
    name: 'WhatsApp',
    icon: '💬',
    color: 'bg-green-500 hover:bg-green-600',
    getUrl: (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`,
  },
  {
    name: 'Telegram',
    icon: '✈️',
    color: 'bg-sky-500 hover:bg-sky-600',
    getUrl: (text: string) => `https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(text)}`,
  },
  {
    name: 'Twitter/X',
    icon: '𝕏',
    color: 'bg-gray-900 hover:bg-black',
    getUrl: (text: string) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
  },
  {
    name: 'Facebook',
    icon: 'f',
    color: 'bg-blue-600 hover:bg-blue-700',
    getUrl: (_: string, url: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  },
  {
    name: 'LinkedIn',
    icon: 'in',
    color: 'bg-blue-700 hover:bg-blue-800',
    getUrl: (_: string, url: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
];

export function ShareModal({ tournament: t, onClose }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!t) return null;

  const shareText = buildShareText(t);
  const pageUrl = `${window.location.origin}/tournaments/${t.id}`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(pageUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-sm p-6 z-10">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-foreground">Share Tournament</h3>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-muted transition-colors">
            <X size={16} />
          </button>
        </div>

        <p className="text-sm font-semibold text-foreground mb-1 truncate">{t.name}</p>
        <p className="text-xs text-muted-foreground mb-5">Share this tournament with your friends</p>

        <div className="grid grid-cols-5 gap-2 mb-5">
          {PLATFORMS.map((p) => (
            <a
              key={p.name}
              href={p.getUrl(shareText, pageUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex flex-col items-center gap-1 p-2 rounded-xl text-white text-center transition-colors ${p.color}`}
              title={p.name}
            >
              <span className="text-base font-bold">{p.icon}</span>
              <span className="text-[8px] font-bold">{p.name.split('/')[0]}</span>
            </a>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            readOnly
            value={pageUrl}
            className="flex-1 px-3 py-2 rounded-xl border border-border text-xs bg-muted text-muted-foreground truncate"
          />
          <button
            onClick={copyLink}
            className="px-3 py-2 rounded-xl bg-foreground text-background text-xs font-bold flex items-center gap-1.5 hover:opacity-80 transition-opacity"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>
    </div>
  );
}
