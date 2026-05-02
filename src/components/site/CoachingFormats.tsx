import { Reveal } from "./Reveal";

const formats = [
  {
    title: "Regular Group Chess Coaching",
    subtitle: "A small, interactive group of kids",
    bgColor: "bg-surface",
    borderColor: "border-border",
    tableHeaderColor: "bg-background/50",
    description: "Offers flexibility in learning chess at a steady pace",
    details: [
      { k: "Frequency", v: "2 days/week" },
      { k: "No of Sessions", v: "24" },
      { k: "Duration", v: "3 Months" },
      { k: "Age Group", v: "5 to 15 Years" },
      { k: "Batch Size", v: "8" },
      { k: "Format", v: "Live Online sessions" },
    ],
    footer: "Game Analysis | Live Chess Playing | Tests | Assessment will be part of the curriculum",
  },
  {
    title: "One-on-one Chess Classes",
    subtitle: "One-on-one private chess coaching",
    bgColor: "bg-card",
    borderColor: "border-brand-coral/30",
    tableHeaderColor: "bg-brand-coral/10",
    description: "Get personalised, one-on-one chess coaching with a dedicated coach.",
    details: [
      { k: "Frequency", v: "2 days/week" },
      { k: "No of Sessions", v: "20" },
      { k: "Duration", v: "2.5 Months" },
      { k: "Age Group", v: "4 to 15 Years" },
      { k: "Batch Size", v: "1" },
      { k: "Format", v: "Live Online sessions" },
    ],
    footer: "Game Analysis | Live Chess Playing | Tests | Assessment will be part of the curriculum",
  },
  {
    title: "Focused Group Chess Coaching",
    subtitle: "A small, interactive group of kids",
    bgColor: "bg-surface",
    borderColor: "border-border",
    tableHeaderColor: "bg-background/50",
    description: "Focuses more on implementation & frequent analysis in a smaller group",
    details: [
      { k: "Frequency", v: "2 days/week" },
      { k: "No of Sessions", v: "24" },
      { k: "Duration", v: "3 Months" },
      { k: "Age Group", v: "5 to 15 Years" },
      { k: "Batch Size", v: "4" },
      { k: "Format", v: "Live Online sessions" },
    ],
    footer: "Game Analysis | Live Chess Playing | Tests | Assessment will be part of the curriculum",
  },
];

export const CoachingFormats = () => {
  return (
    <section className="py-20 sm:py-32 bg-background">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal className="text-center mb-16">
          <p className="eyebrow uppercase">Coaching Formats</p>
          <h2 className="display-2 mt-3 text-4xl sm:text-6xl text-foreground">Choose Your Path</h2>
        </Reveal>

        <div className="grid lg:grid-cols-3 gap-8">
          {formats.map((f, i) => (
            <Reveal key={f.title} delay={i * 100}>
              <div className={`rounded-[40px] border ${f.borderColor} ${f.bgColor} p-8 h-full flex flex-col transition-all duration-500 hover:border-brand-coral/50`}>
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-semibold text-foreground leading-tight tracking-tight">{f.title}</h3>
                  <p className="text-[13px] text-muted-foreground mt-2 font-light uppercase tracking-widest">{f.subtitle}</p>
                </div>

                <div className="rounded-2xl overflow-hidden border border-border bg-background/50">
                  <table className="w-full text-[13px] border-collapse">
                    <tbody>
                      {f.details.map((d, idx) => (
                        <tr key={d.k} className={`border-b border-border/50`}>
                          <td className="py-3 px-5 text-muted-foreground font-light">{d.k}</td>
                          <td className="py-3 px-5 text-right font-medium text-foreground">{d.v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-8 text-center flex-1">
                  <p className="text-sm text-muted-foreground font-light leading-relaxed">
                    {f.description}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-border/50">
                   <p className="text-[10px] text-muted-foreground/60 leading-relaxed text-center font-medium uppercase tracking-tighter">
                    {f.footer}
                  </p>
                </div>
                
                <button className={`mt-8 w-full py-4 rounded-2xl bg-foreground text-background font-semibold text-sm hover:opacity-90 transition-opacity`}>
                  Enquire Now
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
