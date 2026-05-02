import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";

const events = [
  {
    date: "Jun 14, 2026",
    title: "Imperial Junior Cup",
    location: "Online · Lichess Arena",
    type: "Tournament",
    desc: "Rapid 10+0 Swiss for U16 students. Prizes for top 3 in each section.",
  },
  {
    date: "Jul 02, 2026",
    title: "Endgame Masterclass with GM Volkov",
    location: "Live on Zoom",
    type: "Workshop",
    desc: "A 90-minute deep dive into rook endgames you'll actually meet in your games.",
  },
  {
    date: "Aug 10, 2026",
    title: "Summer Chess Camp",
    location: "Imperial Studio, London",
    type: "Camp",
    desc: "Five-day in-person camp with daily lessons, simuls, and a closing tournament.",
  },
  {
    date: "Sep 21, 2026",
    title: "Open Simul Night",
    location: "Online",
    type: "Exhibition",
    desc: "Play one of our titled coaches in a 20-board simultaneous exhibition. Free to join.",
  },
];

const Events = () => (
  <PageLayout
    eyebrow="Events"
    title={<>Tournaments, camps & <span className="text-brand-gradient">masterclasses</span>.</>}
    description="Sharpen your game alongside our community. Open to students and visitors alike."
  >
    <section className="py-12 sm:py-20 bg-background">
      <div className="mx-auto max-w-4xl px-6 space-y-4">
        {events.map((e, i) => (
          <Reveal key={e.title} delay={i * 60}>
            <article className="rounded-3xl border border-border bg-card p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start">
              <div className="sm:w-40 shrink-0">
                <p className="text-xs uppercase tracking-wider text-accent">{e.type}</p>
                <p className="mt-1 text-foreground font-semibold">{e.date}</p>
                <p className="text-sm text-muted-foreground">{e.location}</p>
              </div>
              <div className="flex-1">
                <h2 className="text-xl sm:text-2xl font-semibold text-foreground">{e.title}</h2>
                <p className="mt-2 text-muted-foreground font-light">{e.desc}</p>
              </div>
              <button className="bg-cta-gradient text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:opacity-95 transition-opacity self-start sm:self-center">
                Register
              </button>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  </PageLayout>
);

export default Events;