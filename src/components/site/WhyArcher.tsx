import { Reveal } from "./Reveal";
import featureGlobe from "@/assets/feature-globe.png";
import featureFide from "@/assets/feature-fide.png";
import featurePrice from "@/assets/feature-price.png";
import featureCoaching from "@/assets/feature-coaching.png";

const features = [
  {
    title: "Global Presence",
    image: featureGlobe,
  },
  {
    title: "FIDE-Rated Trainers",
    image: featureFide,
  },
  {
    title: "Affordable Price",
    image: featurePrice,
  },
  {
    title: "Individual Coaching",
    image: featureCoaching,
  }
];

export const WhyArcher = () => {
  return (
    <section className="py-24 bg-white text-black relative overflow-hidden border-t border-border/50">
      <div className="mx-auto max-w-7xl px-6 relative z-10">
        <Reveal className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-4 h-4 rounded-full border-2 border-brand-coral/20 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-coral" />
            </div>
            <span className="text-sm font-medium uppercase tracking-widest text-muted-foreground">Innovative Learning</span>
          </div>
          
          <h2 className="text-4xl sm:text-5xl font-bold text-black mb-8 uppercase tracking-tight text-center">
            Why Imperial ?
          </h2>
          
          <p className="max-w-4xl mx-auto text-lg text-muted-foreground font-medium leading-relaxed text-center">
            Utilizing a decade of experience, we have created online chess classes and a support platform catering to children between the ages of 4 to 15. Our team of hand-picked, monitored, and extensively trained Coaches ensures the provision of exceptional service, with all Coaches being certified professionals. Through our Remote Learning program, you can access our interactive and practical tutoring sessions from anywhere, using your desktop, tablet, or mobile phone. Our chess coaching has consistently yielded results, with nearly all our students surpassing expected performance levels upon completing their sessions with us.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 100}>
              <div className="glass-3d rounded-[2.5rem] p-8 aspect-square flex flex-col items-center justify-center text-center">
                <div className="w-32 h-32 mb-10 flex items-center justify-center">
                  <img src={f.image} alt={f.title} className="w-full h-full object-contain" />
                </div>
                <h3 className="text-xl font-bold text-black leading-tight">
                  {f.title.split(' ').map((word, idx) => (
                    <span key={idx} className="block">{word}</span>
                  ))}
                </h3>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
