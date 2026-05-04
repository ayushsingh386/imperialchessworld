import { Reveal } from "./Reveal";
import objCertified from "@/assets/objective-certified.png";
import objLive from "@/assets/objective-live.png";
import objCurriculum from "@/assets/objective-curriculum.png";
import objWorld from "@/assets/objective-world.png";
import objCoaches from "@/assets/objective-coaches.png";
import objManager from "@/assets/objective-manager.png";

const OBJECTIVES = [
  {
    title: "Certified by Brainova Learning",
    description: "Earn level completion certificates from our government-recognized parent organization, Brainova Learning Pvt Ltd.",
    image: objCertified,
  },
  {
    title: "Live Personalized Chess Classes Online",
    description: "Interactive & engaging online chess classes for kids tailored to your child's learning pace.",
    image: objLive,
  },
  {
    title: "Structured Chess Curriculum",
    description: "A scientifically designed chess training curriculum developed through years of expertise.",
    image: objCurriculum,
  },
  {
    title: "World's #1 Online Chess Academy",
    description: "Shaping young minds through chess, loved by students and trusted by parents worldwide.",
    image: objWorld,
  },
  {
    title: "Expert Chess Coaches",
    description: "Internationally experienced & skilled chess coaches guiding your child to success.",
    image: objCoaches,
  },
  {
    title: "Dedicated Relationship Manager",
    description: "Seamless learning support for parents and students to ensure smooth online learning.",
    image: objManager,
  },
];

export const Objectives = () => {
  return (
    <section className="py-24 bg-background border-t border-border/50">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal className="text-center mb-20">
          <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-black mb-5">Our Mission</p>
          <h2 className="text-4xl sm:text-5xl font-medium text-foreground leading-[1.1] tracking-tight uppercase">
            Built for World Champions.
          </h2>
          <p className="mt-6 text-base sm:text-lg text-muted-foreground font-normal max-w-2xl mx-auto">
            Everything you need to master the game, from your first move to your first title.
          </p>
        </Reveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12 sm:gap-16">
          {OBJECTIVES.map((obj, i) => (
            <Reveal key={obj.title} delay={i * 100}>
              <div className="flex flex-col items-center text-center">
                <div className="w-28 h-28 mb-8 rounded-2xl bg-surface border border-border/50 flex items-center justify-center p-6 shadow-sm group hover:scale-105 transition-transform duration-500">
                  <img src={obj.image} alt="" className="w-full h-full object-contain" />
                </div>
                <h3 className="text-xl font-medium text-foreground mb-4 uppercase tracking-tight">{obj.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed font-normal opacity-80">
                  {obj.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
