import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";

const ALL_ACHIEVEMENTS = [
  {
    name: "Kiet Nguyen",
    location: "Australia",
    title: "+310 Rating Jump in 8 Months",
    description: "Climbed from 1655 to 1965 FIDE Classical rating between January and August 2025. A fearless competitor closing in on the 2000 milestone.",
  },
  {
    name: "Shreyanshi Jain",
    location: "India",
    title: "World Record Holder (U-7)",
    description: "The only Under-7 girl in the world with FIDE ratings in all three formats—Classical, Rapid, and Blitz. National School Chess Champion with a 9/9 score.",
  },
  {
    name: "Reyaansh Chakrabarty",
    location: "Australia",
    title: "11-Year-Old FIDE Master",
    description: "Holds a FIDE rating of 2346. Australian National U16 Champion 2024. One of the youngest players in history to defeat a Grandmaster.",
  },
  {
    name: "Nirvaan Shah",
    location: "India",
    title: "Hat-Trick MSSA Champion",
    description: "Three-time consecutive MSSA Chess title winner (2022-2024), standing undefeated with 24 wins across three editions.",
  },
  {
    name: "Arush Santosh",
    location: "India",
    title: "National Amateur Silver Medalist",
    description: "Secured Silver at the National Amateur Chess Championship 2024. Displayed remarkable resilience and endgame technique throughout the tournament.",
  },
  {
    name: "Sophia Zhang",
    location: "USA",
    title: "State Scholastic Champion",
    description: "Winner of the New York State Scholastic Chess Championship. Sophia's aggressive tactical style makes her one of the top-ranked juniors in her age group.",
  },
  {
    name: "Aditya Verma",
    location: "UAE",
    title: "Sharjah Masters Junior Star",
    description: "Recognized as the most promising junior at the Sharjah Masters. Aditya gained over 150 ELO points in a single tournament series.",
  },
  {
    name: "Liam O'Connor",
    location: "Ireland",
    title: "All-Ireland School Champion",
    description: "Led his school team to a historic victory in the All-Ireland Schools Chess finals, remaining undefeated on Board 1.",
  },
];

const AchievementsPage = () => (
  <PageLayout
    eyebrow="Success Stories"
    title={<>Global <span className="text-brand-gradient">Achievements</span>.</>}
    description="Celebrating the records, ratings, and resilience of our students worldwide. Join the legacy of champions."
  >
    <section className="py-24 bg-background">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {ALL_ACHIEVEMENTS.map((a, i) => (
            <Reveal key={a.name} delay={i * 80}>
              <div className="group relative h-full flex flex-col overflow-hidden rounded-[2.5rem] border border-border/40 bg-surface/30 backdrop-blur-sm p-8 transition-all duration-500 hover:bg-surface hover:border-brand-coral/20 hover:shadow-[0_40px_100px_-40px_hsl(var(--foreground)/0.1)]">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <h3 className="text-lg font-medium text-foreground tracking-tight uppercase">{a.name}</h3>
                    <p className="text-[10px] text-brand-coral font-medium uppercase tracking-widest mt-1">{a.location}</p>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-background border border-border/50 text-[9px] font-medium uppercase tracking-widest text-muted-foreground">
                    Record
                  </div>
                </div>
                
                <h4 className="text-base text-foreground mb-4 font-medium leading-snug">{a.title}</h4>
                <p className="text-[13px] text-muted-foreground font-normal leading-relaxed flex-1">
                  {a.description}
                </p>

                <div className="mt-8 pt-6 border-t border-border/40 flex items-center justify-between">
                  <span className="text-[9px] uppercase tracking-widest text-muted-foreground/60 font-medium">Certified Achievement</span>
                  <div className="flex gap-1.5">
                     {[...Array(5)].map((_, i) => (
                      <div key={i} className="w-1.5 h-1.5 rounded-full bg-brand-coral/30" />
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  </PageLayout>
);

export default AchievementsPage;
