import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";
import kruphaPhoto from "@/assets/student-krupha.jpg";
import viaanPhoto from "@/assets/student-viaan.jpg";
import shauryaPhoto from "@/assets/student-shaurya.png";
import shreeyaPhoto from "@/assets/student-shreeya.jpg";
import vihaPhoto from "@/assets/student-viha.jpg";
import yashashreePhoto from "@/assets/student-yashashree.jpg";

const ALL_ACHIEVEMENTS = [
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
    photoHeight: "h-80",
    points: [
      "🏆 Winner — Interzonal Intercollegiate Chess Championship 2025",
      "🥇 Winner — Intercollegiate Zone 2 Chess Championship 2025",
      "🌐 Represented University of Mumbai at State & National Level (2 consecutive years)",
      "🏅 Mumbai City District Under-19 Champion (twice)",
    ],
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
              <div className="group relative h-full flex flex-col overflow-hidden rounded-[2.5rem] border border-border/40 bg-surface/30 backdrop-blur-sm transition-all duration-500 hover:bg-surface hover:border-brand-coral/20 hover:shadow-[0_40px_100px_-40px_hsl(var(--foreground)/0.1)]">
                {a.photo && (
                  <div className={`relative w-full ${a.photoHeight || "h-64"} overflow-hidden rounded-t-[2.5rem]`}>
                    <img 
                      src={a.photo} 
                      alt={a.name} 
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" 
                      style={{ objectPosition: a.objectPosition || "center", transform: a.transform || undefined }} 
                    />
                    <div className="absolute bottom-4 left-5 right-5 flex justify-between items-end">
                      <div className="drop-shadow-[0_2px_5px_rgba(0,0,0,0.85)] flex flex-col items-start">
                        <h3 className="text-base font-medium text-white tracking-tight uppercase leading-tight">{a.name}</h3>
                        <span className="inline-flex items-center mt-1.5 px-2.5 py-0.5 rounded bg-white text-[9px] text-brand-coral font-bold uppercase tracking-widest shadow-sm">
                          {a.location}
                        </span>
                      </div>
                      <div className="px-3 py-1 rounded-full bg-white/90 border border-border/50 text-[9px] font-medium uppercase tracking-widest text-black shrink-0">
                        Champion
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex flex-col flex-1 p-8">
                {!a.photo && (
                  <div className="flex justify-between items-start mb-8">
                    <div className="flex flex-col items-start">
                      <h3 className="text-lg font-medium text-foreground tracking-tight uppercase">{a.name}</h3>
                      <span className="inline-flex items-center mt-1 px-2.5 py-0.5 rounded bg-white text-[9px] text-brand-coral font-bold uppercase tracking-widest shadow-sm">
                        {a.location}
                      </span>
                    </div>
                    <div className="px-3 py-1 rounded-full bg-background border border-border/50 text-[9px] font-medium uppercase tracking-widest text-muted-foreground">
                      Record
                    </div>
                  </div>
                )}
                
                <h4 className="text-base text-foreground mb-4 font-medium leading-snug">{a.title}</h4>
                <ul className="flex-1 space-y-2">
                  {(a.points || []).map((pt: string, idx: number) => (
                    <li key={idx} className="text-[13px] text-muted-foreground font-normal leading-snug flex items-start gap-2">
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 pt-6 border-t border-border/40 flex items-center justify-between">
                  <span className="text-[9px] uppercase tracking-widest text-muted-foreground/60 font-medium">Certified Achievement</span>
                  <div className="flex gap-1.5">
                     {[...Array(5)].map((_, i) => (
                      <div key={i} className="w-1.5 h-1.5 rounded-full bg-brand-coral/30" />
                    ))}
                  </div>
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
