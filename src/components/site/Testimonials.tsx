import { useEffect, useState } from "react";
import { client } from "@/lib/sanity";
import { Reveal } from "./Reveal";

const staticReviews = [
  { q: "Aniket is a wonderful coach and absolutely brilliant with younger kids. His skills, knowledge and patience with kids is beyond what I can put in words. Aniket's teaching skills are inspirational.", who: "Prasad Kattimani", role: "Parent" },
  { q: "My daughter is learning from Aniket Sir for quite a long time and we are very satisfied with her performance. Sir guides his students well. He is polite and friendly.", who: "Swati Agrawal", role: "Parent" },
  { q: "The chess class is really good and very helpful. The teacher explained the game in an easy way. Learned new strategies, improved moves, and now it feels more confident while playing.", who: "Saurav Paul", role: "Student" },
  { q: "Very professional and engaging classes. The trainer makes even difficult Concepts easy to understand. My daughter looks forward to every session and has started participating confidently.", who: "Komal Mehta", role: "Parent" },
  { q: "My teacher is Ms. Shamika. She is a very good teacher and she helps me by giving hints. She gives me puzzles and we play games together. ICW organizes many tournaments.", who: "Rykah Agarwal", role: "Student" },
];

export const Testimonials = () => {
  const [reviews, setReviews] = useState<any[]>(staticReviews);
  const [i, setI] = useState(0);

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const query = '*[_type == "testimonial"]';
        const data = await client.fetch(query);
        if (data && data.length > 0) {
          const formatted = data.map((t: any) => ({
            q: t.quote,
            who: t.who,
            role: t.role,
          }));
          setReviews(formatted);
        }
      } catch (error) {
        console.error("Sanity fetch error (Testimonials):", error);
      }
    };
    fetchTestimonials();
  }, []);

  useEffect(() => {
    if (reviews.length === 0) return;
    const id = setInterval(() => setI((v) => (v + 1) % reviews.length), 6000);
    return () => clearInterval(id);
  }, [reviews.length]);

  if (reviews.length === 0) return null;

  const r = reviews[i];
  return (
    <section className="py-20 sm:py-32 bg-background overflow-hidden">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <Reveal>
          <div className="flex flex-col items-center gap-6 mb-12">
            <div className="flex items-center gap-3 px-4 py-2 rounded-full border border-border bg-surface">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M23.49 12.275c0-.826-.074-1.621-.212-2.387H12v4.512h6.44c-.277 1.493-1.12 2.758-2.386 3.606v3.0h3.864C22.181 18.99 23.49 15.918 23.49 12.275z" fill="#4285F4"/>
                <path d="M12 24c3.24 0 5.958-1.075 7.944-2.914l-3.864-3.0c-1.072.718-2.443 1.143-4.08 1.143-3.14 0-5.795-2.12-6.742-4.973H1.393v3.093C3.376 21.328 7.394 24 12 24z" fill="#34A853"/>
                <path d="M5.258 14.256c-.24-.718-.377-1.483-.377-2.256s.137-1.538.377-2.256V6.651H1.393C.505 8.423 0 10.4 0 12.5s.505 4.077 1.393 5.849l3.865-3.093z" fill="#FBBC05"/>
                <path d="M12 4.773c1.762 0 3.344.605 4.587 1.792l3.438-3.438C17.953 1.053 15.234 0 12 0 7.394 0 3.376 2.672 1.393 6.651l3.865 3.093C6.205 6.893 8.86 4.773 12 4.773z" fill="#EA4335"/>
              </svg>
              <span className="text-xs font-semibold text-foreground uppercase tracking-widest">Google Reviews</span>
            </div>
            <div className="flex items-center gap-0.5 text-yellow-500">
              {[...Array(5)].map((_, i) => (
                <svg key={i} width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              ))}
            </div>
          </div>
        </Reveal>
        
        <div className="relative min-h-[180px]">
          <Reveal key={i}>
            <blockquote className="display-2 text-2xl sm:text-4xl text-foreground font-light leading-snug">
              “{r.q}”
            </blockquote>
          </Reveal>
        </div>

        <Reveal delay={140}>
          <div className="mt-10 flex flex-col items-center">
            <p className="text-sm font-semibold text-foreground">{r.who}</p>
            <p className="text-xs text-muted-foreground mt-1">{r.role} · Verified Google Review</p>
            
            <a 
              href="https://www.google.com/maps/place/Imperial+Chess+World/@19.3833662,72.8291043,17z/data=!4m8!3m7!1s0x3be7aec739fe309d:0x2bf2f41e2e86148a!8m2!3d19.3833662!4d72.8291043!9m1!1b1!16s%2Fg%2F11gd20mwj9" 
              target="_blank" 
              rel="noopener noreferrer"
              className="mt-12 inline-flex items-center gap-2 text-sm font-semibold text-brand-coral hover:opacity-80 transition-opacity"
            >
              View all Google reviews
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </a>
          </div>
        </Reveal>

        <div className="mt-12 flex items-center justify-center gap-3">
          {reviews.map((_, idx) => (
            <button
              key={idx}
              aria-label={`Show review ${idx + 1}`}
              onClick={() => setI(idx)}
              className={`h-1 rounded-full transition-all duration-500 ${idx === i ? "w-10 bg-brand-coral" : "w-2 bg-border hover:bg-muted-foreground/30"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};