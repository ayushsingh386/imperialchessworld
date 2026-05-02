import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";

const Terms = () => (
  <PageLayout
    eyebrow="Legal"
    title="Terms of Service"
    description="Please read these terms carefully before using our services."
  >
    <div className="mx-auto max-w-4xl px-6 py-20">
      <Reveal>
        <div className="prose prose-slate max-w-none">
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-black mb-6 uppercase tracking-tight">1. Acceptance of Terms</h2>
            <p className="text-muted-foreground leading-relaxed">
              By accessing and using Imperial Chess World, you accept and agree to be bound by the terms and provision of this agreement.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-black mb-6 uppercase tracking-tight">2. Use of License</h2>
            <p className="text-muted-foreground leading-relaxed">
              Permission is granted to temporarily download one copy of the materials on Imperial Chess World's website for personal, non-commercial transitory viewing only.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-black mb-6 uppercase tracking-tight">3. Disclaimer</h2>
            <p className="text-muted-foreground leading-relaxed">
              The materials on Imperial Chess World's website are provided on an 'as is' basis. Imperial Chess World makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-black mb-6 uppercase tracking-tight">4. Limitations</h2>
            <p className="text-muted-foreground leading-relaxed">
              In no event shall Imperial Chess World or its suppliers be liable for any damages arising out of the use or inability to use the materials on Imperial Chess World's website.
            </p>
          </section>
        </div>
      </Reveal>
    </div>
  </PageLayout>
);

export default Terms;
