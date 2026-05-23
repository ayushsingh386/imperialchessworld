
import React from 'react';

const COUNTRIES = [
  { name: "India", flag: "https://flagcdn.com/w40/in.png" },
  { name: "USA", flag: "https://flagcdn.com/w40/us.png" },
  { name: "Australia", flag: "https://flagcdn.com/w40/au.png" },
  { name: "UK", flag: "https://flagcdn.com/w40/gb.png" },
  { name: "Canada", flag: "https://flagcdn.com/w40/ca.png" },
  { name: "UAE", flag: "https://flagcdn.com/w40/ae.png" },
  { name: "Singapore", flag: "https://flagcdn.com/w40/sg.png" },
  { name: "Germany", flag: "https://flagcdn.com/w40/de.png" },
  { name: "France", flag: "https://flagcdn.com/w40/fr.png" },
  { name: "Japan", flag: "https://flagcdn.com/w40/jp.png" },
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
                <img src={item.flag} alt={item.name} className="w-6 h-auto object-contain rounded-[3px] shadow-sm" />
                <span className="text-sm font-bold text-black uppercase tracking-widest">{item.name}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
