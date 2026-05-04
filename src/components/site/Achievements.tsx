import { useEffect, useState } from "react";
import { Reveal } from "./Reveal";
import { Link } from "react-router-dom";
import { client } from "@/lib/sanity";

const staticAchievements = [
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
];

export const Achievements = () => {
  const [achievements, setAchievements] = useState<any[]>(staticAchievements);

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const query = '*[_type == "achievement"]';
        const data = await client.fetch(query);
        if (data && data.length > 0) {
          setAchievements(data);
        }
      } catch (error) {
        console.error("Sanity fetch error (Achievements):", error);
      }
    };
    fetchAchievements();
  }, []);

  return (
    <section className="py-24 sm:py-32 bg-background relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] -translate-y-1/2 pointer-events-none" />
      
      <div className="mx-auto max-w-7xl relative z-10">
        <Reveal className="text-center mb-16 px-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.4em] text-accent mb-3">Success Stories</p>
          <h2 className="text-3xl sm:text-5xl font-medium text-foreground leading-[1.1] tracking-tight uppercase">
            Global Achievements.
          </h2>
        </Reveal>

        <div className="relative flex overflow-hidden py-10 bg-white/50 border-y border-border/40">
          <div 
            className="flex whitespace-nowrap animate-marquee-left pause-on-hover min-w-full"
            style={{ animationDuration: '40s' }}
          >
            {[...achievements, ...achievements].map((a, i) => (
              <div 
                key={`${a.name}-${i}`} 
                className="mx-8 w-[350px] sm:w-[450px] shrink-0 whitespace-normal"
              >
                <div className="group h-full relative overflow-hidden rounded-[2.5rem] border border-border/40 bg-white p-10 transition-all duration-500 hover:shadow-[0_40px_80px_rgba(0,0,0,0.1)] hover:-translate-y-2">
                  <div className="flex flex-col h-full">
                    <div className="flex justify-between items-start mb-8">
                      <div>
                        <h3 className="text-lg font-bold text-black tracking-tight uppercase">{a.name}</h3>
                        <p className="text-[10px] text-brand-coral font-black uppercase tracking-widest mt-1">{a.location}</p>
                      </div>
                      <div className="px-3 py-1 rounded-full bg-black text-white text-[9px] font-bold uppercase tracking-widest">
                        Champion
                      </div>
                    </div>
                    
                    <h4 className="text-base text-black mb-4 font-bold leading-snug">{a.title}</h4>
                    <p className="text-sm text-muted-foreground font-medium leading-relaxed flex-1">
                      {a.description}
                    </p>

                    <div className="mt-8 pt-6 border-t border-border/40 flex items-center justify-between">
                      <span className="text-[9px] uppercase tracking-widest text-black/40 font-bold">FIDE Certified Record</span>
                      <div className="flex gap-1.5">
                         {[...Array(5)].map((_, i) => (
                          <div key={i} className="w-1.5 h-1.5 rounded-full bg-brand-coral" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 text-center">
          <Link 
            to="/achievements"
            className="inline-block px-10 py-4 rounded-full border border-black text-[10px] font-bold uppercase tracking-[0.2em] text-black hover:bg-black hover:text-white transition-all"
          >
            View all achievements
          </Link>
        </div>
      </div>
    </section>
  );
};
