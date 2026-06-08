import { useEffect, useState } from "react";
import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";
import coachAniket from "@/assets/coach-aniket.jpg";
import coachPradip from "@/assets/coach-pradip.jpg";
import founderPradip from "@/assets/founder-pradip.jpg";
import opsAvatar from "@/assets/leadership-ops.png";
import teamAyush from "@/assets/team-ayush.jpg";
import teamSohan from "@/assets/team-sohan.jpg";
import { Objectives } from "@/components/site/Objectives";
import storyImage from "@/assets/story-heritage.png";
import { Marquee } from "@/components/site/Marquee";
import { COUNTRIES } from "@/data/countries";
import { client, urlFor } from "@/lib/sanity";

const staticTeam = [
  {
    name: "Aniket Uttam Garud",
    role: "Co-Founder & CEO",
    bio: "State Arbiter and Chess in School certified educator. U25 state champion (2018) with a passion for nurturing strategic thinking in young minds since 2016.",
    avatar: coachAniket,
    objectPosition: "center 23%",
    transform: "scale(1.2) translateY(2%)",
  },
  {
    name: "Pradip Suthar",
    role: "Co-Founder & Managing Director",
    bio: "FIDE National Instructor (NI) since 2023 with 5+ years of strategic chess coaching experience. Veteran competitor across the national circuit.",
    avatar: founderPradip,
    objectPosition: "center 22%",
    transform: "scale(1.2) translateY(2%)",
  },
];

const staticCoachesTeam = [
  {
    name: "Sohan Ujjaen",
    role: "Lead Coach",
    avatar: teamSohan,
    objectPosition: "center 30%",
    transform: "scale(1.45) translateY(4%)",
  },
  {
    name: "Ayush Singh",
    role: "Coach & Technical Head",
    avatar: teamAyush,
    objectPosition: "56% 30%",
    transform: "scale(1.4) translateY(4%) translateX(-2%)",
  },
  {
    name: "Shravani Shinde",
    role: "Admin & Operations",
    objectPosition: "center 30%",
    transform: "scale(1.25) translateY(6%)",
  },
];

const About = () => {
  const [team, setTeam] = useState<any[]>(staticTeam);
  const [coachesTeam, setCoachesTeam] = useState<any[]>(staticCoachesTeam);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const query = '*[_type == "teamMember"]';
        const data = await client.fetch(query);
        if (data && data.length > 0) {
          const formatted = data.map((m: any) => ({
            name: m.name,
            role: m.role,
            bio: m.bio,
            avatar: m.avatar ? urlFor(m.avatar).url() : "https://images.unsplash.com/photo-1529665253569-6d01c0eaf7b6?q=80&w=800&auto=format&fit=crop",
          }));
          setTeam(formatted);
        }
      } catch (error) {
        console.error("Sanity fetch error (About Team):", error);
      }
    };
    fetchTeam();
  }, []);

  return (
    <PageLayout
      eyebrow="About Us"
      title={<>Chess, taught with <span className="text-brand-gradient">care</span>.</>}
      description="Imperial Chess World, a brand of Brainova Learning Private Limited, is a premier chess academy dedicated to nurturing strategic thinking in young minds since 2016."
    >
      <section className="py-12 sm:py-20 bg-background space-y-24">
        {/* Our Story Section */}
        <div className="mx-auto max-w-5xl px-6">
          <Reveal>
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                <p className="eyebrow uppercase text-brand-coral">Our Story</p>
                <h2 className="text-3xl sm:text-5xl font-bold text-foreground mt-4 leading-tight uppercase tracking-tight">
                  A Legacy of <br /> Grandmastery.
                </h2>
                <div className="mt-8 space-y-6 text-base sm:text-lg text-muted-foreground font-normal leading-relaxed">
                  <p>
                    Established in 2016 under Brainova Learning Private Limited, Imperial Chess World (ICW) is a premier chess academy dedicated to nurturing strategic thinking in young minds through the royal game of chess.
                  </p>
                  <p>
                    Since our inception, we have trained over 5,000 students across 5 countries and organized 100+ tournaments. Our mission is to guide students in mastering chess with quality lessons focused on deep understanding and enhanced imagination skills.
                  </p>
                </div>
              </div>
              <div className="relative aspect-square rounded-[3rem] overflow-hidden border border-border shadow-2xl">
                <div className="absolute inset-0 bg-cta-gradient opacity-10" />
                <img
                  src={storyImage}
                  alt="Chess heritage"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </Reveal>
        </div>

        <Objectives />
        {/* Global Presence Section */}
        <Reveal delay={100}>
          <div className="mt-12 py-12 bg-white/30 backdrop-blur-sm border-y border-border/40">
            <p className="eyebrow uppercase text-center mb-10">Our Global Presence</p>
            <Marquee items={COUNTRIES} speed={40} />
          </div>
        </Reveal>

        {/* Leadership Team Section */}
        <Reveal delay={200}>
          <div className="mt-24 text-center">
            <p className="eyebrow uppercase">Leadership Team</p>
            <h3 className="display-2 mt-3 text-3xl sm:text-4xl text-foreground uppercase tracking-tight font-bold">Meet the Founders</h3>
            <div className="mt-16 grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
              {team.map((m) => (
                <div key={m.name} className="group rounded-3xl border border-border bg-card overflow-hidden hover:border-brand-coral/50 transition-colors">
                  <div className="aspect-square overflow-hidden bg-surface">
                    <img
                      src={m.avatar}
                      alt={m.name}
                      className="w-full h-full object-cover"
                      style={{
                        objectPosition: m.objectPosition || "center",
                        transform: m.transform || undefined
                      }}
                    />
                  </div>
                  <div className="p-6">
                    <h4 className="font-semibold text-foreground text-lg">{m.name}</h4>
                    <p className="text-brand-coral text-sm font-medium mt-1">{m.role}</p>
                    <p className="mt-4 text-sm text-muted-foreground font-light leading-relaxed">{m.bio}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Our Team Section */}
            <div className="mt-28">
              <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-accent mb-3">Our Team</p>
              <h4 className="text-xl sm:text-2xl font-bold uppercase text-foreground tracking-tight mb-16">Core Team & Specialists</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
                {coachesTeam.map((c) => (
                  <div key={c.name} className="flex flex-col items-center p-6 rounded-3xl border border-border/40 bg-surface/20 backdrop-blur-sm hover:border-brand-coral/30 hover:bg-surface/50 hover:shadow-lg transition-all duration-300">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden shrink-0 border-[3px] border-white shadow-md bg-surface mb-4">
                      <img
                        src={c.avatar}
                        alt={c.name}
                        className="w-full h-full object-cover"
                        style={{
                          objectPosition: c.objectPosition || "center",
                          transform: c.transform || undefined
                        }}
                      />
                    </div>
                    <div className="text-center">
                      <h5 className="font-bold text-foreground text-sm leading-tight uppercase tracking-tight">{c.name}</h5>
                      <p className="text-[10px] text-brand-coral font-semibold uppercase tracking-widest mt-2">{c.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </PageLayout>
  );
};

export default About;