import { Reveal } from "./Reveal";

const tiers = [
  {
    name: "Casual",
    price: "$49",
    cadence: "/month",
    desc: "Group classes and a weekly puzzle pack.",
    features: ["2 group lessons / week", "Weekly puzzle pack", "Community Discord", "Monthly tournament entry"],
  },
  {
    name: "Serious",
    price: "$149",
    cadence: "/month",
    desc: "Personalised coaching with a titled mentor.",
    features: ["4 private lessons / month", "Custom opening repertoire", "Game analysis with coach", "All Casual benefits"],
    featured: true,
  },
  {
    name: "Elite",
    price: "$499",
    cadence: "/month",
    desc: "Grandmaster mentorship and tournament prep.",
    features: ["Weekly 1:1 with a GM", "Tournament travel prep", "Daily training plan", "All Serious benefits"],
  },
];

const Check = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0 mt-1">
    <path d="M2 7.5l3 3 7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Pricing = () => (
  <section id="pricing" className="py-20 sm:py-32 bg-surface">
    <div className="mx-auto max-w-6xl px-6">
      <Reveal className="text-center mb-14 sm:mb-20">
        <p className="eyebrow uppercase">Membership</p>
        <h2 className="display-2 mt-3 text-4xl sm:text-6xl text-foreground">Choose your plan.</h2>
        <p className="mt-5 text-lg text-muted-foreground font-light">Cancel anytime. No setup fees.</p>
      </Reveal>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tiers.map((t, i) => (
          <Reveal key={t.name} delay={i * 80}>
            <div
              className={`rounded-3xl p-8 h-full flex flex-col ${
                t.featured
                  ? "bg-foreground text-background"
                  : "bg-card text-foreground border border-border"
              }`}
            >
              <p className={`text-sm font-medium ${t.featured ? "opacity-70" : "text-muted-foreground"}`}>{t.name}</p>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="display-2 text-5xl">{t.price}</span>
                <span className={`text-sm ${t.featured ? "opacity-70" : "text-muted-foreground"}`}>{t.cadence}</span>
              </div>
              <p className={`mt-3 text-sm font-light ${t.featured ? "opacity-80" : "text-muted-foreground"}`}>{t.desc}</p>
              <ul className="mt-8 space-y-3 text-sm flex-1">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <Check />
                    <span className={t.featured ? "opacity-90" : "text-foreground"}>{f}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                className={`mt-8 inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-medium transition-opacity ${
                  t.featured
                    ? "bg-background text-foreground hover:opacity-90"
                    : "bg-foreground text-background hover:opacity-90"
                }`}
              >
                Get started
              </a>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);