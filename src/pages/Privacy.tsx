import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";

const Privacy = () => (
  <PageLayout
    eyebrow="Legal"
    title="Privacy Policy"
    description="Your privacy is paramount to us. Learn how we protect your data."
  >
    <div className="mx-auto max-w-4xl px-6 py-20">
      <Reveal>
        <div className="prose prose-slate max-w-none">
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-black mb-6 uppercase tracking-tight">1. Information We Collect</h2>
            <p className="text-muted-foreground leading-relaxed">
              We collect information you provide directly to us, such as when you create an account, register for a course, or contact us for support. This may include your name, email address, phone number, and payment information.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-black mb-6 uppercase tracking-tight">2. How We Use Your Information</h2>
            <p className="text-muted-foreground leading-relaxed">
              We use the information we collect to provide, maintain, and improve our services, to process transactions, and to communicate with you about our programs and updates.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-black mb-6 uppercase tracking-tight">3. Data Security</h2>
            <p className="text-muted-foreground leading-relaxed">
              We implement a variety of security measures to maintain the safety of your personal information. Your personal data is contained behind secured networks and is only accessible by a limited number of persons who have special access rights.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-black mb-6 uppercase tracking-tight">4. Third-Party Disclosure</h2>
            <p className="text-muted-foreground leading-relaxed">
              We do not sell, trade, or otherwise transfer to outside parties your personally identifiable information unless we provide you with advance notice, except as described in our full policy.
            </p>
          </section>
        </div>
      </Reveal>
    </div>
  </PageLayout>
);

export default Privacy;
