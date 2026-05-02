import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";
import coach1 from "@/assets/coach-1.jpg";
import coach2 from "@/assets/coach-2.jpg";
import coach3 from "@/assets/coach-3.jpg";
import coach4 from "@/assets/coach-4.jpg";

const posts = [
  {
    img: coach1,
    tag: "Openings",
    title: "Why the London System keeps winning club games",
    excerpt: "A look at the structures, plans, and tactical motifs that make this opening so reliable below 2200.",
    author: "GM Mikhail Volkov",
    date: "Apr 22, 2026",
  },
  {
    img: coach2,
    tag: "Endgames",
    title: "Three rook endgames every improver should memorize",
    excerpt: "Lucena, Philidor, and the short-side defense — drilled into a 20-minute study plan.",
    author: "IM Sara Lin",
    date: "Apr 15, 2026",
  },
  {
    img: coach3,
    tag: "Mindset",
    title: "Calm hands, sharp moves: a routine for OTB tournaments",
    excerpt: "A pre-game and between-rounds checklist used by our top junior students.",
    author: "FM Daniel Reyes",
    date: "Apr 03, 2026",
  },
  {
    img: coach4,
    tag: "Training",
    title: "How to study your own games (without crying)",
    excerpt: "A four-step framework for honest self-analysis that actually translates into rating points.",
    author: "WGM Elena Petrova",
    date: "Mar 27, 2026",
  },
];

const Blogs = () => (
  <PageLayout
    eyebrow="Blogs"
    title={<>Notes from the <span className="text-brand-gradient">board</span>.</>}
    description="Coach essays, training tips, and tournament reports — fresh every week."
  >
    <section className="py-12 sm:py-20 bg-background">
      <div className="mx-auto max-w-6xl px-6 grid md:grid-cols-2 gap-8">
        {posts.map((p, i) => (
          <Reveal key={p.title} delay={i * 80}>
            <article className="group cursor-pointer">
              <div className="overflow-hidden rounded-3xl">
                <img
                  src={p.img}
                  alt={p.title}
                  className="w-full aspect-[16/10] object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <p className="mt-5 text-xs uppercase tracking-wider text-accent">{p.tag}</p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground group-hover:text-accent transition-colors">
                {p.title}
              </h2>
              <p className="mt-2 text-muted-foreground font-light">{p.excerpt}</p>
              <p className="mt-3 text-xs text-muted-foreground">{p.author} · {p.date}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  </PageLayout>
);

export default Blogs;