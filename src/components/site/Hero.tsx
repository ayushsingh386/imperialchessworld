import { useEffect, useRef, useState } from "react";
import heroKids from "@/assets/hero-kids.png";
import { Reveal } from "./Reveal";
import { Link } from "react-router-dom";
import { client, urlFor } from "@/lib/sanity";

const staticHero = {
  title: "Think. Plan. \nWin.",
  subtitle: "",
  primaryButtonText: "Book your free trial",
  primaryButtonLink: "/free-trial",
  secondaryButtonText: "Explore classes",
  secondaryButtonLink: "/courses",
  image: heroKids,
};


export const Hero = () => {
  const [hero, setHero] = useState<any>(staticHero);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const fetchHero = async () => {
      try {
        const query = '*[_type == "hero"][0]';
        const data = await client.fetch(query);
        if (data) {
          setHero({
            title: data.title,
            subtitle: data.subtitle,
            primaryButtonText: data.primaryButtonText,
            primaryButtonLink: data.primaryButtonLink,
            secondaryButtonText: data.secondaryButtonText,
            secondaryButtonLink: data.secondaryButtonLink,
            image: data.image ? urlFor(data.image).url() : heroKids,
          });
        }
      } catch (error) {
        console.error("Sanity fetch error (Hero):", error);
      }
    };
    // fetchHero(); // Commented out to prioritize local code changes over CMS data
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    let mouseX = 0;
    let mouseY = 0;
    let scrollY = 0;
    let raf = 0;

    const apply = () => {
      if (parallaxRef.current) {
        parallaxRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY + scrollY}px, 0)`;
      }
      raf = 0;
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };

    const onMove = (e: MouseEvent) => {
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      const cx = (e.clientX - rect.left) / rect.width - 0.5;
      const cy = (e.clientY - rect.top) / rect.height - 0.5;
      mouseX = cx * 18;
      mouseY = cy * 14;
      schedule();
    };
    const onScroll = () => {
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      scrollY = -rect.top * 0.12;
      schedule();
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="top" className="pt-16 sm:pt-20 pb-4 sm:pb-8 bg-background scroll-mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div ref={sectionRef as never} className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_40px_80px_-40px_hsl(var(--foreground)/0.35)] bg-brand-gradient">
            <div className="absolute inset-0 bg-brand-gradient" />
            <div className="relative w-full h-[560px] sm:h-[640px] md:h-[720px] overflow-hidden">
              <div
                ref={parallaxRef}
                className="absolute inset-0 will-change-transform transition-transform duration-[400ms] ease-out"
              >
                <img
                  src={hero.image}
                  alt="Hero Chess"
                  className="w-full h-full object-cover opacity-80 scale-[1.05]"
                />
              </div>
            </div>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(var(--foreground)/0.0)_0%,_hsl(var(--foreground)/0.5)_100%)]" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />

            <div className="absolute inset-0 flex flex-col">
              <div className="flex-1 flex items-center justify-center px-6 text-center">
                <div className="max-w-3xl animate-fade-in">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 backdrop-blur-md px-4 py-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-white/90 font-medium">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-coral animate-pulse" />
                    Now enrolling · Spring cohort
                  </span>
                  <h1 className="text-4xl sm:text-6xl md:text-7xl font-medium mt-5 text-white drop-shadow-[0_4px_30px_rgba(0,0,0,0.35)] leading-[1.1] tracking-tight uppercase whitespace-pre-line break-words">
                    {hero.title}
                  </h1>
                  {hero.subtitle && (
                    <p className="mt-6 text-sm sm:text-base text-white/85 font-normal max-w-xl mx-auto break-words">
                      {hero.subtitle}
                    </p>
                  )}
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <Link
                      to={hero.primaryButtonLink}
                      className="bg-cta-gradient text-white px-8 py-3.5 rounded-2xl text-[12px] font-bold uppercase tracking-[0.2em] shadow-lg shadow-brand-coral/20 hover:scale-[1.03] transition-all"
                    >
                      {hero.primaryButtonText}
                    </Link>
                    <Link
                      to={hero.secondaryButtonLink}
                      className="bg-white/10 backdrop-blur-md border border-white/30 text-white px-7 py-3.5 rounded-2xl text-[12px] font-bold uppercase tracking-[0.2em] hover:bg-white/20 transition-all"
                    >
                      {hero.secondaryButtonText}
                    </Link>
                  </div>

                  <div className="mt-10 flex items-center justify-center gap-8 text-white/80 text-[10px] font-medium uppercase tracking-widest">
                    <div className="flex items-center gap-2">
                      <span className="text-base text-white">2K+</span>
                      <span>Students</span>
                    </div>
                    <span className="h-3 w-px bg-white/20" />
                    <div className="flex items-center gap-2">
                      <span className="text-base text-white">15</span>
                      <span>Grandmasters</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};