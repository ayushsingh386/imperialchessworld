import { ReactNode } from "react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { Reveal } from "./Reveal";

interface PageLayoutProps {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  children: ReactNode;
}

export const PageLayout = ({ eyebrow, title, description, children }: PageLayoutProps) => (
  <main className="bg-background text-foreground min-h-screen">
    <Nav />
    <section className="pt-32 sm:pt-40 pb-12 sm:pb-16 bg-background">
      <div className="mx-auto max-w-5xl px-6 text-center">
        <Reveal>
          {eyebrow && <p className="eyebrow uppercase">{eyebrow}</p>}
          <h1 className="display-1 mt-3 text-4xl sm:text-6xl md:text-7xl text-foreground">
            {title}
          </h1>
          {description && (
            <p className="mt-5 text-lg text-muted-foreground font-light max-w-2xl mx-auto">
              {description}
            </p>
          )}
        </Reveal>
      </div>
    </section>
    {children}
    <Footer />
  </main>
);