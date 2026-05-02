
import React from 'react';

const COUNTRIES = [
  { name: "India", flag: "🇮🇳" },
  { name: "USA", flag: "🇺🇸" },
  { name: "Australia", flag: "🇦🇺" },
  { name: "UK", flag: "🇬🇧" },
  { name: "Canada", flag: "🇨🇦" },
  { name: "UAE", flag: "🇦🇪" },
  { name: "Singapore", flag: "🇸🇬" },
  { name: "Germany", flag: "🇩🇪" },
  { name: "France", flag: "🇫🇷" },
  { name: "Japan", flag: "🇯🇵" },
];

export const Marquee = ({ items, speed = 40, direction = 'left' }: { items: any[], speed?: number, direction?: 'left' | 'right' }) => {
  return (
    <div className="relative flex overflow-hidden py-10 bg-white/50 border-y border-border/40">
      <div 
        className={`flex whitespace-nowrap animate-marquee-${direction} pause-on-hover min-w-full`} 
        style={{ animationDuration: `${speed}s` }}
      >
        {[...items, ...items].map((item, idx) => (
          <div key={idx} className="flex shrink-0 items-center gap-4 mx-12">
            {typeof item === 'string' ? (
              <span className="text-3xl sm:text-4xl font-black text-black/5 uppercase tracking-tighter hover:text-brand-coral/20 transition-colors cursor-default select-none">
                {item}
              </span>
            ) : (
              <div className="flex items-center gap-3 bg-white border border-border/60 px-6 py-3 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                <span className="text-2xl">{item.flag}</span>
                <span className="text-sm font-bold text-black uppercase tracking-widest">{item.name}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
