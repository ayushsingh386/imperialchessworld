import { Reveal } from "./Reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Who are the lessons for?",
    a: "Players of every level — from absolute beginners learning the moves to tournament players preparing for title norms.",
  },
  {
    q: "How does the free trial work?",
    a: "Pick a date and time slot in the schedule form. A coach reviews your level and confirms a 30-minute one-on-one session within 24 hours.",
  },
  {
    q: "What platform do you use?",
    a: "Live lessons run over Zoom with a shared interactive board. Homework and analysis are shared through Lichess studies.",
  },
  {
    q: "Can I switch coaches or plans?",
    a: "Yes. You can change coach or plan at any time from your member dashboard — no extra fees, no questions asked.",
  },
  {
    q: "Do you offer tournament preparation?",
    a: "Our Elite tier includes opening prep, opponent scouting, and post-game analysis tailored to your upcoming events.",
  },
];

export const FAQ = () => (
  <section id="faq" className="py-20 sm:py-32 bg-surface scroll-mt-24">
    <div className="mx-auto max-w-3xl px-6">
      <Reveal className="text-center mb-12 sm:mb-16">
        <p className="eyebrow uppercase">FAQ</p>
        <h2 className="display-2 mt-3 text-4xl sm:text-6xl text-foreground">Questions, answered.</h2>
      </Reveal>
      <Reveal>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border-border">
              <AccordionTrigger className="text-left text-base sm:text-lg font-medium text-foreground hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground font-light leading-relaxed">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </div>
  </section>
);