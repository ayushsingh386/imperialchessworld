import { useEffect, useState } from "react";
import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";
import kruphaPhoto from "@/assets/student-krupha.jpg";
import viaanPhoto from "@/assets/student-viaan.jpg";
import kruphaDivya from "@/assets/krupha-divya.jpg";
import kruphaVaishali from "@/assets/krupha-vaishali.jpg";
import kruphaBbmp from "@/assets/krupha-bbmp-mindmaster.png";
import kruphaNationalU13 from "@/assets/krupha-national-u13.jpg";
import shreeyaTrophy from "@/assets/shreeya-trophy.png";
import shauryaTrophy from "@/assets/shaurya-trophy.jpg";
import { client, urlFor } from "@/lib/sanity";

const staticImages = [
  { src: viaanPhoto, alt: "Viaan Khandelwal", span: "md:col-span-2 md:row-span-2", label: { name: "Viaan Khandelwal", title: "Wyoming Open Champion (U1800)" }, objectPosition: "center 55%" },
  { src: kruphaPhoto, alt: "Krupha S Ukkali", span: "md:col-span-2 md:row-span-2", label: { name: "Krupha S Ukkali", title: "National & State Multi-Champion · Pune GM Women's Champion" }, objectPosition: "center 28%" },
  { src: kruphaBbmp, alt: "Krupha S Ukkali", span: "md:col-span-2 md:row-span-2", label: { name: "Krupha S Ukkali", title: "Crowned BBMP Mindmaster Junior Champion" }, objectPosition: "center 30%" },
  { src: kruphaDivya, alt: "Krupha S Ukkali", label: { name: "Krupha S Ukkali", title: "With Woman Grandmaster Divya Deshmukh" }, objectPosition: "center 25%" },
  { src: kruphaVaishali, alt: "Krupha S Ukkali", label: { name: "Krupha S Ukkali", title: "With Grandmaster Vaishali Rameshbabu" }, objectPosition: "center 25%" },
  { src: kruphaNationalU13, alt: "Krupha S Ukkali", label: { name: "Krupha S Ukkali", title: "At the 38th National U-13 Girls Chess Championship" }, objectPosition: "center 25%" },
  { src: shreeyaTrophy, alt: "Shreeya Joshi", label: { name: "Shreeya Joshi", title: "DSO Divisional Chess Champion" }, objectPosition: "center 22%" },
  { src: shauryaTrophy, alt: "Shaurya Singh", label: { name: "Shaurya Singh", title: "South Africa U14 National Champion" }, objectPosition: "center 48%" },
];

const Gallery = () => {
  const [images, setImages] = useState<any[]>(staticImages);
  const [selectedImage, setSelectedImage] = useState<any | null>(null);

  useEffect(() => {
    if (selectedImage) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [selectedImage]);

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
                  className={`group relative overflow-hidden rounded-2xl cursor-pointer ${img.span ?? ""}`}
                  onClick={() => setSelectedImage(img)}
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    style={img.objectPosition ? { objectPosition: img.objectPosition } : undefined}
                  />
                  {/* Click to View Overlay Badge */}
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[9px] font-bold uppercase tracking-widest border border-white/10 shadow-lg">
                      🔍 Click to View
                    </span>
                  </div>
                  {img.label && (
                    <div className="absolute inset-0 bg-black/40 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none group-hover:bg-black/50 transition-all duration-300" />
                  )}
                  {img.label && (
                    <div className="absolute bottom-0 left-0 right-0 p-5 transform translate-y-1 group-hover:translate-y-0 transition-all duration-300">
                      <div className="mb-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-black text-[9px] font-black uppercase tracking-widest leading-none">
                          🏆 Champion
                        </span>
                      </div>
                      <h3 className="text-white font-bold text-base uppercase tracking-tight leading-tight">{img.label.name}</h3>
                      <p className="text-white/70 text-[11px] mt-1 font-medium leading-snug">{img.label.title}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 md:p-6 transition-all duration-300 animate-fade-in"
          onClick={() => setSelectedImage(null)}
        >
          <button
            className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors bg-white/10 hover:bg-white/20 p-2.5 rounded-full z-50"
            onClick={() => setSelectedImage(null)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>

          <div
            className="relative max-w-5xl max-h-[85vh] overflow-hidden rounded-3xl bg-black border border-white/10 shadow-2xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage.src}
              alt={selectedImage.alt}
              className="max-w-full max-h-[85vh] object-contain rounded-3xl"
              style={selectedImage.objectPosition ? { objectPosition: selectedImage.objectPosition } : undefined}
            />
            {selectedImage.label && (
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black via-black/80 to-transparent text-left">
                <div className="mb-2.5">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-black text-[9px] font-black uppercase tracking-widest leading-none">
                    🏆 Champion
                  </span>
                </div>
                <h3 className="text-white font-extrabold text-xl uppercase tracking-tight leading-none">{selectedImage.label.name}</h3>
                <p className="text-white/80 text-sm mt-1.5 font-medium leading-snug">{selectedImage.label.title}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </PageLayout>
  );
};

export default Gallery;