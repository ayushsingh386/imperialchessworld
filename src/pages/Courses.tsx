import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";
import { COURSES as staticCourses } from "@/data/courses";
import { CoachingFormats } from "@/components/site/CoachingFormats";
import { client, urlFor } from "@/lib/sanity";

const Courses = () => {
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
            ageRange: c.ageRange,
            tagline: c.tagline,
            duration: c.duration,
            highlights: c.highlights || [],
            avatar: c.avatar ? urlFor(c.avatar).url() : "https://images.unsplash.com/photo-1529665253569-6d01c0eaf7b6?q=80&w=800&auto=format&fit=crop",
          }));
          setCourses(formatted);
        }
      } catch (error) {
        console.error("Sanity fetch error (Courses):", error);
      }
    };
    fetchCourses();
  }, []);

  return (
    <PageLayout
      eyebrow="Courses"
      title={<>A path for <span className="text-brand-gradient">every level</span>.</>}
      description="Structured curricula taught live by titled coaches. Switch tracks anytime as you grow."
    >
      <section className="py-12 sm:py-20 bg-background">
        <div className="mx-auto max-w-6xl px-6 grid md:grid-cols-2 gap-6">
          {courses.map((c, i) => (
            <Reveal key={c.slug} delay={i * 80}>
              <article className="group rounded-[2.5rem] border border-border/50 bg-card p-10 h-full flex flex-col hover:shadow-xl hover:border-brand-blue/20 transition-all duration-500">
                <div className="flex gap-8 items-start mb-8">
                  <div className="h-20 w-20 rounded-2xl overflow-hidden bg-surface border border-border shrink-0 shadow-sm">
                    <img src={c.avatar} alt={c.title} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-brand-blue font-semibold mb-2">{c.ageRange}</p>
                    <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">{c.title}</h2>
                  </div>
                </div>
                
                <p className="text-lg text-muted-foreground font-normal leading-relaxed mb-6">
                  {c.tagline}
                </p>
                
                <p className="text-sm text-foreground/70 font-medium mb-8">
                  {c.duration}
                </p>
                
                <ul className="space-y-4 text-[15px] text-muted-foreground flex-1 mb-10">
                  {c.highlights.map((h: string) => (
                    <li key={h} className="flex items-center gap-3">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-brand-blue shrink-0">
                        <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      {h}
                    </li>
                  ))}
                </ul>
                
                <div className="flex flex-wrap gap-4">
                  <Link
                    to={`/courses/${c.slug}`}
                    className="inline-flex items-center justify-center bg-foreground text-background px-9 py-4 rounded-full text-[13px] font-semibold uppercase tracking-wider hover:opacity-90 transition-all shadow-md active:scale-95"
                  >
                    View course
                  </Link>
                  <Link
                    to="/free-trial"
                    className="inline-flex items-center justify-center border border-border text-foreground px-9 py-4 rounded-full text-[13px] font-semibold uppercase tracking-wider hover:bg-surface transition-all active:scale-95"
                  >
                    Free trial
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
      <CoachingFormats />
    </PageLayout>
  );
};

export default Courses;