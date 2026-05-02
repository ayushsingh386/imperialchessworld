import { Reveal } from "./Reveal";
import { COURSES } from "@/data/courses";
import { Link } from "react-router-dom";

export const Programs = () => (
  <section id="programs" className="py-20 sm:py-32 bg-surface">
    <div className="mx-auto max-w-6xl px-6">
      <Reveal className="text-center mb-14 sm:mb-20">
        <p className="eyebrow uppercase">Programs</p>
        <h2 className="display-2 mt-3 text-4xl sm:text-6xl text-foreground">A path for every player.</h2>
        <p className="mt-5 text-lg text-muted-foreground max-w-xl mx-auto font-light">
          Structured tracks from first move to grandmaster mastery.
        </p>
      </Reveal>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {COURSES.map((p, i) => (
          <Reveal key={p.slug} delay={i * 80}>
            <Link to={`/courses/${p.slug}`} className="block h-full">
              <article className="group bg-card border border-border rounded-3xl p-6 h-full flex flex-col items-center text-center transition-all duration-500 hover:shadow-[0_20px_60px_-20px_hsl(var(--foreground)/0.18)] hover:border-brand-coral/30">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-surface mb-6 border border-border group-hover:scale-105 transition-transform duration-500">
                  <img
                    src={p.avatar}
                    alt={`${p.title} program`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-lg font-semibold text-foreground tracking-tight">{p.title}</h3>
                <p className="mt-3 text-[13px] text-muted-foreground font-light leading-tight">{p.tagline}</p>
                <span className="mt-auto pt-4 text-xs font-semibold text-brand-coral uppercase tracking-wider group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Explore <span aria-hidden>→</span>
                </span>
              </article>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);