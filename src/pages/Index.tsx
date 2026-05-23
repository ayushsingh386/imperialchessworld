import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { DemoInfo } from "@/components/site/DemoInfo";
import { WhyImperial } from "@/components/site/WhyImperial";
import { RotatingSyllabus } from "@/components/site/RotatingSyllabus";
import { Coaches } from "@/components/site/Coaches";
import { Testimonials } from "@/components/site/Testimonials";
import { Achievements } from "@/components/site/Achievements";
import { Schedule } from "@/components/site/Schedule";
import { FAQ } from "@/components/site/FAQ";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { Marquee } from "@/components/site/Marquee";
import { COUNTRIES } from "@/data/countries";

const ACHIEVEMENT_TITLES = [
  "World Record Holder (U-7)",
  "11-Year-Old FIDE Master",
  "Hat-Trick MSSA Champion",
  "+310 Rating Jump in 8 Months",
  "National School Champion",
  "Grandmaster Defeater",
];

const Index = () => {
  const ld = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "Imperial Chess World",
    description: "World-class chess coaching, programs, tournaments and mentorship from grandmasters.",
    url: typeof window !== "undefined" ? window.location.href : "",
  };
  return (
    <main className="bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Nav />
      <Hero />
      <WhyImperial />
      <RotatingSyllabus />
      <Coaches />
      <Testimonials />
      <Achievements />
      <Schedule />
      <DemoInfo />
      <Contact />
      <Marquee items={COUNTRIES} speed={30} />
      <Footer />
    </main>
  );
};

export default Index;
