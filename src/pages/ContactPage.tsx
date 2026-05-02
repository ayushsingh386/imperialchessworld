import { PageLayout } from "@/components/site/PageLayout";
import { Contact } from "@/components/site/Contact";

const ContactPage = () => (
  <PageLayout
    eyebrow="Contact Us"
    title={<>Let's <span className="text-brand-gradient">talk chess</span>.</>}
    description="Questions about a course, a coach, or your child's plan? We usually reply within a day."
  >
    <Contact />
  </PageLayout>
);

export default ContactPage;