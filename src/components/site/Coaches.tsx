import { useEffect, useState } from "react";
import { client, urlFor } from "@/lib/sanity";
import c1 from "@/assets/coach-1.jpg";
import c2 from "@/assets/coach-2.jpg";
import c3 from "@/assets/coach-3.jpg";
import c4 from "@/assets/coach-4.jpg";
import { Reveal } from "./Reveal";

const staticCoaches = [
  { img: c1, name: "Anna Petrova", title: "WGM", rating: "FIDE 2487" },
  { img: c2, name: "Marco Reyes", title: "IM", rating: "FIDE 2521" },
  { img: c3, name: "Arjun Mehta", title: "FM", rating: "FIDE 2398" },
  { img: c4, name: "Helena Vance", title: "WGM", rating: "FIDE 2455" },
];

export const Coaches = () => {
  const [coaches, setCoaches] = useState<any[]>(staticCoaches);

  useEffect(() => {
    const fetchCoaches = async () => {
      try {
        const query = '*[_type == "coach"]';
        const data = await client.fetch(query);
        if (data && data.length > 0) {
          const formatted = data.map((c: any) => ({
            img: c.image ? urlFor(c.image).url() : "https://images.unsplash.com/photo-1529665253569-6d01c0eaf7b6?q=80&w=800&auto=format&fit=crop",
            name: c.name,
            title: c.title,
            rating: c.rating,
          }));
          setCoaches(formatted);
        }
      } catch (error) {
        console.error("Sanity fetch error (Coaches):", error);
      }
    };
    fetchCoaches();
  }, []);

  return (
    <section id="coaches" className="py-20 sm:py-32 bg-background">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal className="text-center mb-14 sm:mb-20">
          <p className="eyebrow uppercase">Coaches</p>
          <h2 className="display-2 mt-3 text-4xl sm:text-6xl text-foreground">Learn from titled players.</h2>
        </Reveal>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {coaches.map((c, i) => (
            <Reveal key={c.name} delay={i * 60}>
              <figure className="group">
                <div className="overflow-hidden rounded-3xl bg-surface aspect-[4/5]">
                  <img
                    src={c.img}
                    alt={`${c.name}, ${c.title}`}
                    width={800}
                    height={800}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="mt-4">
                  <p className="text-base font-semibold text-foreground">{c.name}</p>
                  <p className="text-sm text-muted-foreground">{c.title} · {c.rating}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};