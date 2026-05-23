import { useEffect, useState, useRef } from "react";
import { client, urlFor } from "@/lib/sanity";
import coachPradip from "@/assets/coach-pradip.png";
import c2 from "@/assets/coach-2.jpg";
import c3 from "@/assets/coach-3.jpg";
import coachRahul from "@/assets/coach-rahul.png";
import gm from "@/assets/grandmaster.jpg";
import { Reveal } from "./Reveal";

const staticCoaches = [
  {
    img: coachPradip,
    name: "Pradip Suthar",
    title: "National Instructor",
    rating: "FIDE NI (2023)",
    specialization: "Tactical Foundations & Game Analysis",
    achievements: [
      "Awarded official FIDE National Instructor title in 2023",
      "Over 5+ years of strategic chess coaching experience",
      "Active tournament player across the Indian national circuit"
    ]
  },
  {
    img: c2,
    name: "Aniket Garud",
    title: "FIDE Certified Coach",
    rating: "FIDE Rated 1513",
    specialization: "Grassroots & Intermediate Training",
    achievements: [
      "Head Coach for Intermediate training programs at ICW",
      "Active competitive player on Chess.com with high rapid tier",
      "Specialist in foundational tactical patterns and checkmates"
    ]
  },
  {
    img: c3,
    name: "Inderjeet Mahindrakar",
    title: "FIDE Certified Coach",
    rating: "FIDE Rated 2201",
    specialization: "Advanced Openings & Endgame Mastery",
    achievements: [
      "Peak Classical FIDE Rating of 2201 (Rapid 2003 / Blitz 2050)",
      "Active competitive champion with Jalna & ICW affiliations",
      "Master analyst of positional structures & endgame calculation"
    ]
  },
  {
    img: coachRahul,
    name: "Rahul Kamath",
    title: "FIDE Certified Coach",
    rating: "FIDE Rated Player",
    specialization: "Middle-Game Tactics & Competitive Prep",
    achievements: [
      "First Runner-up in Mumbai Open competitive chess tournaments",
      "Active competitive tournament player representing state events",
      "Specializes in middle-game pawn structures and tactical prep"
    ]
  },
  {
    img: gm,
    name: "Arpit Pandey",
    title: "FIDE Certified Coach",
    rating: "FIDE Rated Player",
    specialization: "Online Chess Systems & Team Leagues",
    achievements: [
      "Recognized online chess content creator & popular streamer",
      "Specialist in Coach vs Student handicap teaching exhibitions",
      "Experienced organizer of online team challenges & local leagues"
    ]
  }
];

export const Coaches = () => {
  const [coaches, setCoaches] = useState<any[]>(staticCoaches);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCoaches = async () => {
      try {
        const query = '*[_type == "coach"]';
        const data = await client.fetch(query);
        if (data && data.length > 0) {
          const formatted = data.map((c: any) => ({
            img: c.image ? urlFor(c.image).url() : "https://images.unsplash.com/photo-1529665253569-6d01c0eaf7b6?q=80&w=800&auto=format&fit=crop",
            name: c.name,
            title: c.title,
            rating: c.rating,
            specialization: c.specialization || "Chess Instructor",
            achievements: c.achievements || [],
          }));
          setCoaches(formatted);
        }
      } catch (error) {
        console.error("Sanity fetch error (Coaches):", error);
      }
    };
    fetchCoaches();
  }, []);

  const animateScroll = (target: number, duration: number) => {
    if (!scrollRef.current) return;
    const start = scrollRef.current.scrollLeft;
    const change = target - start;
    const startTime = performance.now();

    // Easing function: easeInOutQuad (gives a super smooth fluid glide)
    const easeInOutQuad = (t: number) => {
      return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    };

    const animate = (currentTime: number) => {
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      const easedProgress = easeInOutQuad(progress);

      if (scrollRef.current) {
        scrollRef.current.scrollLeft = start + change * easedProgress;
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  };

  const handleScroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { scrollLeft } = scrollRef.current;
      const scrollAmount = 340 + 24; // Card width (340px) + gap (24px)
      const target = direction === "left" ? scrollLeft - scrollAmount : scrollLeft + scrollAmount;
      animateScroll(target, 800); // 800ms duration for elegant, smooth, non-abrupt scrolling
    }
  };

  return (
    <section id="coaches" className="py-20 sm:py-32 bg-background border-t border-border/40 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-14 sm:mb-20">
          <Reveal className="text-center">
            <p className="eyebrow uppercase">Coaches</p>
            <h2 className="display-2 mt-3 text-4xl sm:text-6xl text-foreground uppercase tracking-tight">
              Learn from certified players.
            </h2>
          </Reveal>
        </div>

        {/* Scrollable Container Wrapper with Absolute Side Navigation Buttons */}
        <div className="relative group">
          
          {/* Left Arrow Button */}
          <button
            onClick={() => handleScroll("left")}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full border border-border bg-white/90 hover:bg-white text-black flex items-center justify-center shadow-lg backdrop-blur-md transition-all duration-300 active:scale-90 hover:scale-105 opacity-0 group-hover:opacity-100 sm:opacity-90 pointer-events-auto"
            aria-label="Scroll left"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={() => handleScroll("right")}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full border border-border bg-white/90 hover:bg-white text-black flex items-center justify-center shadow-lg backdrop-blur-md transition-all duration-300 active:scale-90 hover:scale-105 opacity-0 group-hover:opacity-100 sm:opacity-90 pointer-events-auto"
            aria-label="Scroll right"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {/* Inner Card Slider Box */}
          <div className="relative py-10 bg-white/30 border-y border-border/40 rounded-[2.5rem] backdrop-blur-sm shadow-inner px-4 sm:px-12">
            <div
              ref={scrollRef}
              className="flex overflow-x-auto pb-6 gap-6 scroll-smooth snap-x scrollbar-hide"
              data-lenis-prevent
            >
              {coaches.map((c, i) => (
                <div
                  key={c.name}
                  className="w-[280px] sm:w-[340px] shrink-0 snap-start p-2"
                >
                  <div className="relative group overflow-hidden bg-white border border-border/80 rounded-[2.2rem] shadow-md hover:shadow-xl transition-all duration-500 flex flex-col h-full hover:-translate-y-1">
                    {/* ID Badge Header Decoration */}
                    <div className="h-2.5 w-full bg-cta-gradient" />

                    <div className="p-6 flex flex-col items-center text-center flex-1">
                      {/* Photo Frame */}
                      <div className="relative mb-5 group-hover:scale-105 transition-transform duration-500">
                        <div className="w-28 h-28 rounded-full overflow-hidden border-[4px] border-white shadow-md bg-surface">
                          <img
                            src={c.img}
                            alt={c.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {/* FIDE Seal Icon */}
                        <div className="absolute -bottom-1 -right-1 bg-black text-white rounded-full p-1.5 shadow-md border-2 border-white flex items-center justify-center">
                          <span className="text-[10px] leading-none">♔</span>
                        </div>
                      </div>

                      {/* Name and Rating */}
                      <h3 className="text-lg font-extrabold text-black uppercase tracking-tight mb-1">
                        {c.name}
                      </h3>
                      <div className="flex flex-col gap-1 items-center mb-4">
                        <span
                          className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                            c.title === "National Instructor"
                              ? "bg-brand-coral/10 text-brand-coral border border-brand-coral/20"
                              : "bg-brand-blue/10 text-brand-blue border border-brand-blue/20"
                          }`}
                        >
                          {c.title}
                        </span>
                        <span className="text-[10px] font-bold text-muted-foreground tracking-wider uppercase">
                          {c.rating}
                        </span>
                      </div>

                      {/* Specialization */}
                      <p className="text-[9px] font-black text-black/40 uppercase tracking-widest border-t border-border/60 pt-4 w-full mb-2">
                        Specialization
                      </p>
                      <p className="text-xs font-semibold text-black/80 mb-5 italic leading-tight">
                        "{c.specialization}"
                      </p>

                      {/* Achievements Checklist */}
                      <p className="text-[9px] font-black text-black/40 uppercase tracking-widest border-t border-border/60 pt-4 w-full mb-3">
                        Key Achievements
                      </p>
                      <ul className="text-left w-full space-y-2 text-[12px] text-muted-foreground font-medium flex-1">
                        {c.achievements && Array.isArray(c.achievements) ? c.achievements.map((ach: string, idx: number) => (
                          <li key={idx} className="flex gap-2 items-start leading-tight">
                            <span className="text-brand-coral shrink-0 text-[10px] mt-0.5">✦</span>
                            <span>{ach}</span>
                          </li>
                        )) : null}
                      </ul>
                    </div>

                    {/* ID Card Footer */}
                    <div className="bg-surface/50 border-t border-border/40 py-3.5 px-6 text-center">
                      <span className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-[0.25em]">
                        FIDE ACCREDITED PROFILE
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};