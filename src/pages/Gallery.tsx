import { useEffect, useState } from "react";
import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";
import grandmaster from "@/assets/grandmaster.jpg";
import coach1 from "@/assets/coach-1.jpg";
import coach2 from "@/assets/coach-2.jpg";
import coach3 from "@/assets/coach-3.jpg";
import coach4 from "@/assets/coach-4.jpg";
import king from "@/assets/piece-king.jpg";
import knight from "@/assets/piece-knight.jpg";
import queen from "@/assets/piece-queen.jpg";
import pawn from "@/assets/piece-pawn.jpg";
import { client, urlFor } from "@/lib/sanity";

const staticImages = [
  { src: grandmaster, alt: "Grandmaster studying a position", span: "md:col-span-2 md:row-span-2" },
  { src: coach1, alt: "Coach giving a lesson" },
  { src: king, alt: "King piece close up" },
  { src: coach2, alt: "Student receiving instruction" },
  { src: knight, alt: "Knight piece" },
  { src: coach3, alt: "Coach analyzing a game" },
  { src: queen, alt: "Queen piece" },
  { src: coach4, alt: "Young grandmaster portrait" },
  { src: pawn, alt: "Pawn close up" },
];

const Gallery = () => {
  const [images, setImages] = useState<any[]>(staticImages);

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const query = '*[_type == "galleryImage"]';
        const data = await client.fetch(query);
        if (data && data.length > 0) {
          const formatted = data.map((img: any) => ({
            src: img.image ? urlFor(img.image).url() : "https://images.unsplash.com/photo-1529665253569-6d01c0eaf7b6?q=80&w=800&auto=format&fit=crop",
            alt: img.alt || "Gallery Image",
            span: img.span,
          }));
          setImages(formatted);
        }
      } catch (error) {
        console.error("Sanity fetch error (Gallery):", error);
      }
    };
    fetchImages();
  }, []);

  return (
  <PageLayout
    eyebrow="Gallery"
    title={<>Moments from the <span className="text-brand-gradient">academy</span>.</>}
    description="Lessons, tournaments, and the everyday rhythm of life at Imperial Chess World."
  >
    <section className="py-12 sm:py-20 bg-background">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[180px] sm:auto-rows-[220px] gap-3 sm:gap-4">
            {images.map((img, i) => (
              <div
                key={i}
                className={`overflow-hidden rounded-2xl ${img.span ?? ""}`}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  </PageLayout>
  );
};

export default Gallery;