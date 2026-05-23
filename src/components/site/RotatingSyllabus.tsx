import { useEffect, useState } from "react";
import { Reveal } from "./Reveal";
import { COURSES as staticCourses } from "@/data/courses";
import { Link } from "react-router-dom";
import { client, urlFor } from "@/lib/sanity";

export const RotatingSyllabus = () => {
  const [courses, setCourses] = useState<any[]>(staticCourses);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const query = '*[_type == "course"]';
        const data = await client.fetch(query);
        if (data && data.length > 0) {
          const formatted = data.map((c: any) => ({
            slug: c.slug.current,
            title: c.title,
            avatar: c.avatar ? urlFor(c.avatar).url() : "https://images.unsplash.com/photo-1529665253569-6d01c0eaf7b6?q=80&w=800&auto=format&fit=crop",
          }));
          setCourses(formatted);
        }
      } catch (error) {
        console.error("Sanity fetch error (RotatingSyllabus):", error);
      }
    };
    fetchCourses();
  }, []);

  return (
    <section id="syllabus" className="py-24 bg-[#FAFAFA] border-t border-border/50">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-20">
          <Reveal className="text-center">
            <h2 className="text-4xl sm:text-5xl font-bold text-black mb-6">Curriculum</h2>
            <p className="max-w-3xl mx-auto text-base sm:text-lg text-muted-foreground font-medium leading-relaxed">
              Explore our carefully curated courses designed to elevate your chess skills, whether you're a beginner or an aspiring master. Each course is tailored to ensure maximum learning and development.
            </p>
          </Reveal>
        </div>

        {/* Scroll hint */}
        <div className="flex items-center justify-end gap-2 mb-4 pr-1">
          <style>{`
            @keyframes hint-slide {
              0%, 100% { transform: translateX(0); opacity: 0.45; }
              50% { transform: translateX(6px); opacity: 1; }
            }
          `}</style>
          <span className="text-[11px] font-semibold text-muted-foreground/60 uppercase tracking-widest select-none">
            Scroll to explore
          </span>
          <svg
            width="18" height="14" viewBox="0 0 18 14" fill="none"
            className="text-muted-foreground/50"
            style={{ animation: "hint-slide 1.4s ease-in-out infinite" }}
          >
            <path d="M1 7h14M11 2l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        <div className="flex gap-8 overflow-x-auto pb-12 snap-x scrollbar-hide">
          {courses.map((p, i) => (
            <Reveal key={p.slug} delay={i * 100} className="flex-none w-full sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.33rem)] snap-start">
              <Link to={`/courses/${p.slug}`} className="group relative flex flex-col items-start p-8 rounded-[2rem] glass-3d aspect-[4/5] h-full">
                <article className="h-full flex flex-col items-center text-center">
                  <div className="relative aspect-square w-full rounded-[1.5rem] overflow-hidden bg-[#F3F4F6] mb-6 flex items-center justify-center p-10 group-hover:bg-[#F9FAFB] transition-colors duration-500">
                    <img
                      src={p.avatar}
                      alt={p.title}
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700"
                    />
                    
                    {/* Explore in Details Button Overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                      <span className="text-[11px] font-bold text-white uppercase tracking-wider px-4 py-2 bg-brand-coral rounded-full shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-500">
                        Explore
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-auto w-full">
                    <h3 className="text-xl font-bold text-black tracking-tight group-hover:text-brand-coral transition-colors uppercase">
                      {p.title}
                    </h3>
                  </div>
                </article>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
