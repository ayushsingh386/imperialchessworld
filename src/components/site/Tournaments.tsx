import { Reveal } from "./Reveal";

const events = [
  { date: "May 18", year: "2026", name: "Imperial Spring Open", loc: "Online · Rapid", spots: "Registration open" },
  { date: "Jun 04", year: "2026", name: "Junior Knights Cup", loc: "London · U16", spots: "12 seats left" },
  { date: "Jul 22", year: "2026", name: "Grandmaster Invitational", loc: "Reykjavík · Classical", spots: "Invite only" },
  { date: "Sep 09", year: "2026", name: "Imperial Online Blitz", loc: "Online · Blitz", spots: "Registration open" },
];

export const Tournaments = () => (
  <section id="tournaments" className="py-20 sm:py-32 bg-surface">
    <div className="mx-auto max-w-5xl px-6">
      <Reveal className="text-center mb-14 sm:mb-20">
        <p className="eyebrow uppercase">Tournaments & Events</p>
        <h2 className="display-2 mt-3 text-4xl sm:text-6xl text-foreground">Test your craft.</h2>
      </Reveal>

      <Reveal>
        <article className="bg-foreground text-background rounded-3xl p-10 sm:p-14 mb-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-widest opacity-60">Featured · April 30</p>
            <h3 className="display-2 mt-3 text-3xl sm:text-5xl">World Online Championship Qualifier</h3>
            <p className="mt-4 opacity-70 max-w-md font-light">A 9-round Swiss event. Top 16 advance to the global finals in Dubai.</p>
          </div>
          <a
            href="#contact"
            className="self-start sm:self-end inline-flex items-center bg-background text-foreground px-6 py-3 rounded-full text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Register
          </a>
        </article>
      </Reveal>

      <ul className="divide-y divide-border border-y border-border">
        {events.map((e, i) => (
          <Reveal as="li" key={e.name} delay={i * 50}>
            <div className="grid grid-cols-12 gap-4 py-6 items-center">
              <div className="col-span-3 sm:col-span-2">
                <p className="text-foreground font-semibold tracking-tight">{e.date}</p>
                <p className="text-xs text-muted-foreground">{e.year}</p>
              </div>
              <div className="col-span-6 sm:col-span-7">
                <p className="text-foreground font-medium">{e.name}</p>
                <p className="text-sm text-muted-foreground">{e.loc}</p>
              </div>
              <div className="col-span-3 text-right">
                <p className="text-xs text-muted-foreground mb-1 hidden sm:block">{e.spots}</p>
                <a href="#contact" className="text-sm text-link">Register ›</a>
              </div>
            </div>
          </Reveal>
        ))}
      </ul>
    </div>
  </section>
);