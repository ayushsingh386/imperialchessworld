import { PageLayout } from "@/components/site/PageLayout";
import { Reveal } from "@/components/site/Reveal";

const Cookies = () => (
  <PageLayout
    eyebrow="Legal"
    title="Cookies Policy"
    description="Understanding how we use cookies to improve your experience."
  >
    <div className="mx-auto max-w-4xl px-6 py-20">
      <Reveal>
        <div className="prose prose-slate max-w-none">
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-black mb-6 uppercase tracking-tight">1. What are Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">
              Cookies are small pieces of text sent to your web browser by a website you visit. A cookie file is stored in your web browser and allows the Service or a third-party to recognize you and make your next visit easier and the Service more useful to you.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-black mb-6 uppercase tracking-tight">2. How We Use Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">
              When you use and access the Service, we may place a number of cookies files in your web browser. We use cookies for the following purposes: to enable certain functions of the Service, to provide analytics, to store your preferences, and to enable advertisement delivery.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-black mb-6 uppercase tracking-tight">3. Your Choices Regarding Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you'd like to delete cookies or instruct your web browser to delete or refuse cookies, please visit the help pages of your web browser.
            </p>
          </section>
        </div>
      </Reveal>
    </div>
  </PageLayout>
);

export default Cookies;
