import { useEffect, useState } from "react";
import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";
import ceoAvatar from "@/assets/leadership-ceo.png";
import opsAvatar from "@/assets/leadership-ops.png";
import marketingAvatar from "@/assets/leadership-marketing.png";
import { Objectives } from "@/components/site/Objectives";
import storyImage from "@/assets/story-heritage.png";
import { Marquee } from "@/components/site/Marquee";
import { COUNTRIES } from "@/data/countries";
import { client, urlFor } from "@/lib/sanity";

const staticTeam = [
  {
    name: "Abhijit Hatkar",
    role: "Founder and CEO",
    bio: "Visionary Chess Educator with 18+ years of experience. Peak FIDE rating 2053. FIDE Instructor & Arbiter. Dedicated to empowering learners with strategic thinking and problem-solving skills.",
    avatar: ceoAvatar,
  },
  {
    name: "Vinaykumar Tiwari",
    role: "Head of Operations",
    bio: "13+ years driving growth across education and finance. Global strategy and operations leader, building future-ready systems for accessible, high-quality education.",
    avatar: opsAvatar,
  },
  {
    name: "Trupti Sharma",
    role: "Global Head – Growth & Marketing",
    bio: "Sales & strategy leader with 15+ years experience. Instrumental in international expansion and driving global success through innovative marketing and strategic planning.",
    avatar: marketingAvatar,
  },
];

const About = () => {
  const [team, setTeam] = useState<any[]>(staticTeam);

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
    description="Imperial Chess World is a global leader in online chess training, known for its innovative and personalised approach to teaching the royal game."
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
                    Founded with a vision to make world-class chess education accessible to every aspiring player, Imperial Chess World began as a small collective of passionate coaches. Today, we stand as a global beacon for chess excellence.
                  </p>
                  <p>
                    Over the last decade, we have mentored thousands of students across 20+ countries, helping them secure national titles, world records, and FIDE ratings. Our methodology combines the rigorous traditions of the royal game with modern, interactive technology.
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
            <h3 className="display-2 mt-3 text-3xl sm:text-4xl text-foreground uppercase tracking-tight font-bold">Meet the Visionaries</h3>
            <div className="mt-16 grid md:grid-cols-3 gap-12 max-w-6xl mx-auto">
              {team.map((m) => (
                <div key={m.name} className="group rounded-3xl border border-border bg-card overflow-hidden hover:border-brand-coral/50 transition-colors">
                  <div className="aspect-square overflow-hidden bg-surface">
                    <img src={m.avatar} alt={m.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                  </div>
                  <div className="p-6">
                    <h4 className="font-semibold text-foreground text-lg">{m.name}</h4>
                    <p className="text-brand-coral text-sm font-medium mt-1">{m.role}</p>
                    <p className="mt-4 text-sm text-muted-foreground font-light leading-relaxed">{m.bio}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>
    </PageLayout>
  );
};

export default About;