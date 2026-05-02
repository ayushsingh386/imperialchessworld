import { Link, useParams, Navigate } from "react-router-dom";
import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";
import { COURSES, getCourse } from "@/data/courses";

const CourseDetail = () => {
  const { slug = "" } = useParams();
  const course = getCourse(slug);
  if (!course) return <Navigate to="/courses" replace />;

  const others = COURSES.filter((c) => c.slug !== course.slug);

  return (
    <PageLayout
      eyebrow={course.ageRange}
      title={<><span className="text-brand-gradient">{course.title}</span></>}
      description={course.tagline}
    >
      <section className="py-12 sm:py-16 bg-background">
        <div className="mx-auto max-w-5xl px-6">
          <Reveal>
            <div className="rounded-3xl border border-border bg-card p-8 sm:p-10">
              <div className="flex flex-col md:flex-row gap-10">
                <div className="w-full md:w-1/3 aspect-square rounded-2xl overflow-hidden bg-surface border border-border">
                  <img src={course.avatar} alt={course.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-[13px]">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">Format</p>
                      <p className="mt-2 text-foreground font-medium">Live online</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">Duration</p>
                      <p className="mt-2 text-foreground font-medium">{course.duration}</p>
                    </div>
                    <div className="hidden sm:block">
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">Coaches</p>
                      <p className="mt-2 text-foreground font-medium">FIDE-titled</p>
                    </div>
                  </div>
                  <p className="mt-8 text-lg text-muted-foreground font-light leading-relaxed">{course.description}</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link to="/free-trial" className="bg-cta-gradient text-white px-6 py-3 rounded-full text-sm font-semibold hover:scale-[1.02] transition-transform shadow-lg">
                      Book free trial
                    </Link>
                    <Link to="/contact" className="border border-border text-foreground px-6 py-3 rounded-full text-sm font-medium hover:bg-surface transition-colors">
                      Talk to a coach
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="mt-12">
              <p className="eyebrow uppercase">What you'll learn</p>
              <h2 className="display-2 mt-3 text-3xl sm:text-4xl text-foreground">Highlights</h2>
              <div className="mt-6 grid sm:grid-cols-2 gap-3">
                {course.highlights.map((h) => (
                  <div key={h} className="flex gap-3 rounded-2xl border border-border bg-card px-5 py-4 text-sm text-foreground">
                    <span className="text-accent">●</span>
                    {h}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="mt-14">
              <p className="eyebrow uppercase">Curriculum</p>
              <h2 className="display-2 mt-3 text-3xl sm:text-4xl text-foreground">Module breakdown</h2>
              <ol className="mt-6 space-y-4">
                {course.curriculum.map((m, i) => (
                  <li key={m.title} className="rounded-2xl border border-border bg-card p-6 flex gap-5">
                    <div className="text-accent font-semibold w-8 shrink-0">{String(i + 1).padStart(2, "0")}</div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{m.title}</h3>
                      <p className="mt-1 text-muted-foreground font-light">{m.details}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          <Reveal>
            <div className="mt-16">
              <p className="eyebrow uppercase">Other levels</p>
              <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {others.map((o) => (
                  <Link
                    key={o.slug}
                    to={`/courses/${o.slug}`}
                    className="rounded-2xl border border-border bg-card p-5 hover:bg-surface transition-colors"
                  >
                    <p className="text-xs uppercase tracking-wider text-accent">{o.ageRange}</p>
                    <p className="mt-2 font-semibold text-foreground">{o.title}</p>
                  </Link>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </PageLayout>
  );
};

export default CourseDetail;