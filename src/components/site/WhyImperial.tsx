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
    title: "FIDE-verified Coaches",
    image: featureFide,
  },
  {
    title: "Affordable Price",
    image: featurePrice,
  },
  {
    title: "Personalised Coaching",
    image: featureCoaching,
  }
];

export const WhyImperial = () => {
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
            Why Imperial?
          </h2>
          
          <p className="max-w-4xl mx-auto text-lg text-muted-foreground font-medium leading-relaxed text-center">
            Imperial Chess World, a brand under Brainova Learning Private Limited, is one of India’s most respected and fast-growing chess education platforms. Established in 2016, we are committed to nurturing the next generation of strategic thinkers through the power of chess.
            <br /><br />
            With a presence in 5 countries, a team of 20+ certified coaches, and over 5000 students trained, Imperial Chess World has become a trusted name for chess learning — from early beginners to advanced national-level players. We have successfully organized 100+ tournaments and partnered with 7 leading schools to integrate structured chess education into their curriculum.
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
