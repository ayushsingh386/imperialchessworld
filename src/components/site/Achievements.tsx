import { useEffect, useState } from "react";
import { Reveal } from "./Reveal";
import { Link } from "react-router-dom";
import { client } from "@/lib/sanity";
import kruphaPhoto from "@/assets/student-krupha.jpg";
import viaanPhoto from "@/assets/student-viaan.jpg";
import shauryaPhoto from "@/assets/student-shaurya.png";
import shreeyaPhoto from "@/assets/student-shreeya.jpg";
import vihaPhoto from "@/assets/student-viha.jpg";
import yashashreePhoto from "@/assets/student-yashashree.jpg";

const staticAchievements = [
  {
    name: "Krupha S Ukkali",
    location: "India",
    title: "National & State Multi-Champion",
    photo: kruphaPhoto,
    objectPosition: "center 28%",
    points: [
      "🏆 Junior BBMP Mind Master Title Awardee",
      "🥇 Pune GM Tournament — Women's Category Champion",
      "🥇 3× State School Championship Gold (U13, U17 & Open)",
      "🥈 State Women's Championship — 2nd Place",
    ],
  },
  {
    name: "Viaan Khandelwal",
    location: "USA",
    title: "Wyoming Open Champion",
    photo: viaanPhoto,
    objectPosition: "center 55%",
    points: [
      "🥇 1st Place, U1800 Section at 2026 Wyoming Community Foundation Open",
      "📈 Rating Surge: USCF 1585 → 1728 (+143 ELO)",
      "🔥 Career-Best Performance Rating of 1900+",
      "🎯 Scored 4.5 / 5 Points in a Dominant Tournament Run",
    ],
  },
  {
    name: "Shaurya Singh",
    location: "South Africa",
    title: "U14 National Champion",
    photo: shauryaPhoto,
    objectPosition: "center 38%",
    transform: "scale(1.4) translateY(4%)",
    points: [
      "🏆 U14 South African National Youth Chess Champion",
      "🥇 1st Place Podium Finish at the National Youth Championships",
      "🇿🇦 Official National Representative in international junior events",
      "📈 Elite junior division ranking with continuous rating advancement",
    ],
  },
  {
    name: "Viha Shah",
    location: "India",
    title: "Maharashtra State U15 Runner-Up",
    photo: vihaPhoto,
    objectPosition: "78% 22%",
    transform: "scale(1.4) translateY(4%)",
    points: [
      "🏆 Runner-Up in the Maharashtra State U15 Girls Chess Championship",
      "🥈 Silver Medalist in state-level junior championships",
      "🥇 Multiple podium finishes in state school circuits",
      "📈 Consistent performer in age-group competitive events",
    ],
  },
  {
    name: "Shreeya Joshi",
    location: "India",
    title: "DSO Divisional Champion",
    photo: shreeyaPhoto,
    objectPosition: "center 22%",
    transform: "scale(1.2) translateY(2%)",
    points: [
      "🏆 DSO Divisional Chess Champion",
      "🥇 Gold Medalist in inter-school and divisional chess circuits",
      "📈 Top-ranked junior talent in regional age-group categories",
    ],
  },
  {
    name: "Yashashree Surve",
    location: "India",
    title: "Interzonal Intercollegiate Champion 2025",
    photo: yashashreePhoto,
    objectPosition: "center 18%",
    photoHeight: "h-72",
    points: [
      "🏆 Winner — Interzonal Intercollegiate Chess Championship 2025",
      "🥇 Winner — Intercollegiate Zone 2 Chess Championship 2025",
      "🌐 Represented University of Mumbai at State & National Level (2 consecutive years)",
      "🏅 Mumbai City District Under-19 Champion (twice)",
    ],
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
                <div className="group h-full relative overflow-hidden rounded-[2.5rem] border border-border/40 bg-white transition-all duration-500 hover:shadow-[0_40px_80px_rgba(0,0,0,0.1)] hover:-translate-y-2">
                  {/* Photo */}
                  {a.photo && (
                    <div className={`relative w-full ${a.photoHeight || "h-52"} overflow-hidden rounded-t-[2.5rem]`}>
                      <img
                        src={a.photo}
                        alt={a.name}
                        className="w-full h-full object-cover"
                        style={{
                          objectPosition: a.objectPosition || "center",
                          transform: a.transform || undefined,
                        }}
                      />
                      <div className="absolute bottom-4 left-5 right-5 flex justify-between items-end">
                        <div className="drop-shadow-[0_2px_5px_rgba(0,0,0,0.85)] flex flex-col items-start">
                          <h3 className="text-base font-bold text-white tracking-tight uppercase leading-tight">{a.name}</h3>
                          <span className="inline-flex items-center mt-1.5 px-2 py-0.5 rounded bg-white text-[9px] text-brand-coral font-black uppercase tracking-widest shadow-sm">
                            {a.location}
                          </span>
                        </div>
                        <div className="px-3 py-1 rounded-full bg-white text-black text-[9px] font-bold uppercase tracking-widest shrink-0">
                          Champion
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="flex flex-col h-full p-8">
                    {!a.photo && (
                      <div className="flex justify-between items-start mb-8">
                        <div className="flex flex-col items-start">
                          <h3 className="text-lg font-bold text-black tracking-tight uppercase">{a.name}</h3>
                          <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded bg-white text-[9px] text-brand-coral font-black uppercase tracking-widest shadow-sm">
                            {a.location}
                          </span>
                        </div>
                        <div className="px-3 py-1 rounded-full bg-black text-white text-[9px] font-bold uppercase tracking-widest">
                          Champion
                        </div>
                      </div>
                    )}

                    <h4 className="text-base text-black mb-4 font-bold leading-snug">{a.title}</h4>
                    <ul className="flex-1 space-y-2">
                      {(a.points || []).map((pt: string, idx: number) => (
                        <li key={idx} className="text-sm text-muted-foreground font-medium leading-snug flex items-start gap-2">
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>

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
