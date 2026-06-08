import { useEffect, useState } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeLeft(target: string): TimeLeft {
  const diff = new Date(target).getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function Segment({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center min-w-[40px]">
      <span className="text-lg font-black text-foreground tabular-nums leading-none">
        {String(value).padStart(2, '0')}
      </span>
      <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mt-0.5">{label}</span>
    </div>
  );
}

export function TournamentCountdown({ startDate }: { startDate: string }) {
  const [tl, setTl] = useState<TimeLeft>(getTimeLeft(startDate));

  useEffect(() => {
    const id = setInterval(() => setTl(getTimeLeft(startDate)), 1000);
    return () => clearInterval(id);
  }, [startDate]);

  if (tl.days === 0 && tl.hours === 0 && tl.minutes === 0 && tl.seconds === 0) return null;

  return (
    <div className="flex items-center gap-1.5 text-foreground">
      <Segment value={tl.days} label="d" />
      <span className="text-muted-foreground font-bold text-sm mb-2">:</span>
      <Segment value={tl.hours} label="h" />
      <span className="text-muted-foreground font-bold text-sm mb-2">:</span>
      <Segment value={tl.minutes} label="m" />
      <span className="text-muted-foreground font-bold text-sm mb-2">:</span>
      <Segment value={tl.seconds} label="s" />
    </div>
  );
}
