import { PageLayout } from "@/components/site/PageLayout";
import { Schedule } from "@/components/site/Schedule";

const FreeTrial = () => (
  <PageLayout
    eyebrow="Free Trial"
    title={<>Your first lesson is <span className="text-brand-gradient">on us</span>.</>}
    description="Pick a time that works for you. A titled coach will run a free 30-minute session — no card required."
  >
    <Schedule />
  </PageLayout>
);

export default FreeTrial;