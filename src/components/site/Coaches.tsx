import { useEffect, useState, useRef } from "react";
import { client, urlFor } from "@/lib/sanity";
import coachPradip from "@/assets/coach-pradip.jpg";
import coachAniket from "@/assets/coach-aniket.jpg";
import coachInderjeet from "@/assets/coach-inderjeet.jpg";
import coachRahul from "@/assets/coach-rahul.png";
import gm from "@/assets/grandmaster.jpg";
import coachArpit from "@/assets/coach-arpit.jpg";
import coachShamika from "@/assets/coach-shamika.jpg";
import { Reveal } from "./Reveal";
import Lenis from "lenis";

const staticCoaches = [
  {
    img: coachAniket,
    name: "Aniket Garud",
    title: "Founder & Head Coach",
    specialization: "Grassroots & Intermediate Training",
    objectPosition: "center 23%",
    transform: "scale(1.2) translateY(2%)",
    achievements: [
      "More than 12+ years of chess teaching and professional coaching experience",
      "Founder and Head Coach of Imperial Chess World, training 1000+ students",
      "Passionate developer of youth talent, dedicating 12+ years to nurturing strategic thinking and logical reasoning in young minds",
      "Coached at top schools including Billabong High and JBCN International",
      "Organized over 100+ chess tournaments across regional and institutional circuits",
      "Internationally FIDE rated player with multiple local tournament podium finishes",
    ],
  },
  {
    img: coachPradip,
    name: "Pradip Suthar",
    title: "National Instructor",
    specialization: "Lead Coach for Advanced & Master Students",
    objectPosition: "center 20%",
    transform: "scale(1.25) translateY(3%) translateX(3%)",
    achievements: [
      "Official FIDE National Instructor (NI) Title holder since 2023",
      "Highly dedicated mentor for advanced competitive players, designing customized positional masterclasses that helped 50+ students attain initial FIDE ratings",
      "Represented state in the 38th National Team Chess Championships",
      "Competed in the Commonwealth Chess Championships (Open division)",
      "Veteran competitor in National Amateur & FIDE rating open circuits",
      "Master of positional maneuvering, specializing in Closed Sicilians & Ruy Lopez structures",
    ],
  },
  {
    img: coachShamika,
    name: "Shamika Pal",
    title: "National Arbiter",
    specialization: "Expert Coach for Beginners & Intermediate",
    objectPosition: "center 22%",
    transform: "scale(1.25) translateY(2%)",
    achievements: [
      "Official FIDE National Arbiter (NA) licensed professional",
      "8+ years of professional coaching experience training junior players",
      "Deeply committed to promoting female participation in competitive chess, successfully organizing and coaching girls-only training programs",
      "FIDE rated player with an active Rapid rating of 1541",
      "Specialist in beginner & intermediate foundational development",
      "Curriculum designer for specialized youth & girls-in-chess bootcamps",
    ],
  },
  {
    img: coachInderjeet,
    name: "Inderjeet Mahindrakar",
    title: "FIDE Certified Coach",
    specialization: "Advanced Openings & Endgame Mastery",
    objectPosition: "center 30%",
    transform: "scale(1.25) translateY(6%)",
    achievements: [
      "Champion of the Bihar Open Classical FIDE Rating Tournament (2026)",
      "Committed FIDE Certified Coach with a proven track record of guiding intermediate students to district and state podium finishes",
      "Champion of the 14th Ethugalpura International Rating Open (2024)",
      "Runner-up in the Maharashtra State Amateur & Rapid Chess Championships",
      "Represented India in the Commonwealth Under-20 Chess Championship",
      "FIDE Standard Rating of 2201 (Rapid 2003 / Blitz 2050)",
    ],
  },
  {
    img: coachArpit,
    name: "Arpit Pandey",
    title: "FIDE Rated Player",
    specialization: "Middle-Game Strategy & Tournament Preparation",
    objectPosition: "55% 20%",
    transform: "scale(1.6) translateY(2%)",
    achievements: [
      "Champion of the Winter Cup Classical Below 1600 Rating Tournament (2023), finishing undefeated with 8/9",
      "Dedicated to virtual coaching and modern interactive game analysis, helping junior players build tactical calculation skills and strong tournament mindsets",
      "Specialist in running Coach-vs-Student handicap simultaneous exhibitions to build rapid tactical reflexes",
      "Active FIDE competitor across major national and international opens, including the Namma Bengaluru GM Open (2025)",
      "Strong FIDE-rated active player with Standard rating of 1762 and Rapid rating of 1837",
    ],
  },
];

export const Coaches = () => {
  const [coaches, setCoaches] = useState<any[]>(staticCoaches);
  const [isTouch, setIsTouch] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Detect touch device once on mount
  useEffect(() => {
    setIsTouch(window.matchMedia("(hover: none) and (pointer: coarse)").matches);
  }, []);

  // Fetch from Sanity
  useEffect(() => {
    const fetchCoaches = async () => {
      try {
        const data = await client.fetch('*[_type == "coach"]');
        if (data && data.length > 0) {
          setCoaches(
            data.map((c: any) => ({
              img: c.image
                ? urlFor(c.image).url()
                : "https://images.unsplash.com/photo-1529665253569-6d01c0eaf7b6?q=80&w=800&auto=format&fit=crop",
              name: c.name,
              title: c.title,
              rating: c.rating,
              specialization: c.specialization || "Chess Instructor",
              achievements: c.achievements || [],
            }))
          );
        }
      } catch (err) {
        console.error("Sanity fetch error (Coaches):", err);
      }
    };
    fetchCoaches();
  }, []);

  // Nested horizontal Lenis instance — desktop only
  useEffect(() => {
    if (isTouch) return; // skip on mobile, use native scroll
    if (!wrapperRef.current || !contentRef.current) return;

    const lenis = new Lenis({
      wrapper: wrapperRef.current,
      content: contentRef.current,
      orientation: "horizontal",
      gestureOrientation: "horizontal",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    let rafId: number;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [isTouch]);

  return (
    <section id="coaches" className="py-20 sm:py-32 bg-background border-t border-border/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 mb-14 sm:mb-20">
        <Reveal className="text-center">
          <p className="eyebrow uppercase">Coaches</p>
          <h2 className="display-2 mt-3 text-4xl sm:text-6xl text-foreground uppercase tracking-tight">
            Learn from FIDE certified coaches.
          </h2>
        </Reveal>
      </div>

      {/* Scroll wrapper: native on touch, Lenis on desktop */}
      <div
        ref={wrapperRef}
        className={isTouch ? "overflow-x-auto scrollbar-hide" : "overflow-x-hidden"}
        style={{ overflowY: "visible", WebkitOverflowScrolling: "touch" } as React.CSSProperties}
      >
        <div
          ref={contentRef}
          className="flex gap-6 px-4 sm:px-6 pb-8"
          style={{ width: "max-content" }}
        >
          {coaches.map((c) => (
            <div
              key={c.name}
              className="w-[280px] sm:w-[340px] shrink-0"
            >
              <div className="overflow-hidden bg-white border border-border/80 rounded-[2.2rem] shadow-md hover:shadow-xl transition-all duration-500 flex flex-col h-full hover:-translate-y-1">
                {/* Header accent */}
                <div className="h-2.5 w-full bg-cta-gradient" />

                <div className="p-6 flex flex-col items-center text-center flex-1">
                  {/* Photo */}
                  <div className="relative mb-5">
                    <div className="w-28 h-28 rounded-full overflow-hidden border-[4px] border-white shadow-md bg-surface">
                      <img
                        src={c.img}
                        alt={c.name}
                        className="w-full h-full object-cover"
                        style={{
                          objectPosition: c.objectPosition || "center",
                          transform: c.transform || undefined
                        }}
                      />
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-black text-white rounded-full p-1.5 shadow-md border-2 border-white flex items-center justify-center">
                      <span className="text-[10px] leading-none">♔</span>
                    </div>
                  </div>

                  {/* Name & title */}
                  <h3 className="text-lg font-extrabold text-black uppercase tracking-tight mb-1">
                    {c.name}
                  </h3>
                  <div className="flex flex-col gap-1 items-center mb-4">
                    <span
                      className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${c.title === "National Instructor"
                        ? "bg-brand-coral/10 text-brand-coral border border-brand-coral/20"
                        : "bg-brand-blue/10 text-brand-blue border border-brand-blue/20"
                        }`}
                    >
                      {c.title}
                    </span>
                    {c.rating && (
                      <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
                        {c.rating}
                      </span>
                    )}
                  </div>

                  {/* Specialization */}
                  <p className="text-[9px] font-black text-black/40 uppercase tracking-widest border-t border-border/60 pt-4 w-full mb-2">
                    Specialization
                  </p>
                  <p className="text-xs font-semibold text-black/80 mb-5 italic leading-tight">
                    "{c.specialization}"
                  </p>

                  {/* Achievements */}
                  <p className="text-[9px] font-black text-black/40 uppercase tracking-widest border-t border-border/60 pt-4 w-full mb-3">
                    Key Achievements
                  </p>
                  <ul className="text-left w-full space-y-2 text-[12px] text-muted-foreground font-medium flex-1">
                    {Array.isArray(c.achievements) &&
                      c.achievements.map((ach: string, idx: number) => (
                        <li key={idx} className="flex gap-2 items-start leading-tight">
                          <span className="text-brand-coral shrink-0 text-[10px] mt-0.5">✦</span>
                          <span>{ach}</span>
                        </li>
                      ))}
                  </ul>
                </div>

                {/* Footer */}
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
    </section>
  );
};