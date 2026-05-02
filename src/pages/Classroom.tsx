import { Link } from "react-router-dom";
import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";
import grandmaster from "@/assets/grandmaster.jpg";

const features = [
  { title: "Live HD video", desc: "Crisp two-way video so you never miss a move or a smile." },
  { title: "Interactive board", desc: "Move pieces together in real time, with arrows and highlights." },
  { title: "Game library", desc: "Every lesson is recorded and saved to your personal study." },
  { title: "Homework engine", desc: "Daily tactics tailored to the themes covered in class." },
  { title: "Coach chat", desc: "Message your coach between sessions for quick analysis." },
  { title: "Progress tracker", desc: "See your rating, accuracy, and study streak at a glance." },
];

const Classroom = () => (
  <PageLayout
    eyebrow="Our Classroom"
    title={<>A studio built for <span className="text-brand-gradient">deep learning</span>.</>}
    description="Everything you need to focus on chess — nothing you don't. Designed with our coaches and students."
  >
    <section className="py-8 sm:py-16 bg-background">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <div className="overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_40px_80px_-40px_hsl(var(--foreground)/0.35)]">
            <img src={grandmaster} alt="Inside the Imperial classroom" className="w-full h-[360px] sm:h-[480px] object-cover" />
          </div>
        </Reveal>
      </div>
    </section>

    <section className="py-16 sm:py-24 bg-surface">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 60}>
              <div className="rounded-3xl bg-card border border-border p-7 h-full">
                <h3 className="text-lg font-semibold text-foreground">{f.title}</h3>
                <p className="mt-2 text-muted-foreground font-light">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <div className="mt-12 text-center">
            <Link
              to="/#schedule"
              className="inline-flex bg-cta-gradient text-white px-7 py-3.5 rounded-full text-sm font-semibold shadow-[0_10px_30px_-10px_hsl(var(--brand-coral)/0.6)] hover:opacity-95 transition-opacity"
            >
              Try the classroom — free
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  </PageLayout>
);

export default Classroom;