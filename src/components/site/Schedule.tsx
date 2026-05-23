import { useState, type FormEvent } from "react";
import { toast } from "@/hooks/use-toast";
import { Reveal } from "./Reveal";

const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
const SLOTS = ["Morning", "Afternoon", "Evening"] as const;

export const Schedule = () => {
  const [confirmed, setConfirmed] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const data = Object.fromEntries(formData.entries());

    const GOOGLE_SHEET_URL = "https://script.google.com/macros/s/AKfycbyN-YOUR-SCRIPT-ID-HERE/exec";

    try {
      setLoading(true);
      await fetch(GOOGLE_SHEET_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, formType: "Free Trial Booking" }),
      });
      setConfirmed(true);
      toast({ 
        title: "Trial lesson booked", 
        description: "A coach will confirm the session within 24 hours." 
      });
    } catch (error) {
      console.error("Error!", error);
      toast({ 
        title: "Error", 
        description: "Something went wrong. Please try again later." 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="schedule" className="py-24 sm:py-32 bg-background relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 relative z-10">
        <Reveal className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="text-2xl">♞</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-brand-coral uppercase tracking-tight">
              Book a Free Trial
            </h2>
            <span className="text-2xl">🏰</span>
          </div>
          <p className="text-base text-muted-foreground font-medium">
            Welcome! Please fill out this form to confirm your booking.
          </p>
          <p className="mt-2 text-sm font-semibold">
            <span className="text-destructive">Note:</span> We will only communicate by <span className="font-bold underline">WhatsApp</span>, so please provide your WhatsApp number.
          </p>
        </Reveal>

        <Reveal delay={200}>
          <div className="rounded-[1.5rem] sm:rounded-[2.5rem] border border-border bg-card p-5 sm:p-12 shadow-[0_40px_100px_-40px_hsl(var(--foreground)/0.15)] overflow-hidden">
            {confirmed ? (
              <div className="text-center py-12">
                <div className="mx-auto h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-cta-gradient flex items-center justify-center text-white mb-8">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
                <h3 className="text-xl sm:text-2xl font-medium text-foreground uppercase tracking-tight">Request Received!</h3>
                <p className="mt-4 text-sm sm:text-base text-muted-foreground font-normal max-w-sm mx-auto">
                  We'll contact you via WhatsApp to finalize your free trial.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-x-12 gap-y-6 sm:gap-y-8">
                {/* Country */}
                <div className="space-y-2 sm:space-y-3">
                  <label className="flex items-center gap-2 text-[12px] sm:text-[13px] font-semibold text-foreground">
                    <span className="text-black">🌍</span> Country*
                  </label>
                  <input
                    name="country"
                    required
                    type="text"
                    placeholder="Select Country"
                    className="w-full bg-background border border-border rounded-full px-5 sm:px-6 py-3.5 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                  />
                </div>

                {/* Timezone */}
                <div className="space-y-2 sm:space-y-3">
                  <label className="flex items-center gap-2 text-[12px] sm:text-[13px] font-semibold text-foreground">
                    <span className="text-brand-blue">🕒</span> Timezone*
                  </label>
                  <input
                    name="timezone"
                    required
                    type="text"
                    placeholder="Select Time Zone"
                    className="w-full bg-background border border-border rounded-full px-5 sm:px-6 py-3.5 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                  />
                </div>

                {/* City */}
                <div className="space-y-2 sm:space-y-3">
                  <label className="flex items-center gap-2 text-[12px] sm:text-[13px] font-semibold text-foreground">
                    <span className="text-brand-blue">🏢</span> City*
                  </label>
                  <input
                    name="city"
                    required
                    type="text"
                    placeholder="Enter your city"
                    className="w-full bg-background border border-border rounded-full px-5 sm:px-6 py-3.5 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                  />
                </div>

                {/* Kid's Name */}
                <div className="space-y-2 sm:space-y-3">
                  <label className="flex items-center gap-2 text-[12px] sm:text-[13px] font-semibold text-foreground">
                    <span className="text-brand-blue">👤</span> Kid's Full Name*
                  </label>
                  <input
                    name="kidName"
                    required
                    type="text"
                    placeholder="Enter kid's full name"
                    className="w-full bg-background border border-border rounded-full px-5 sm:px-6 py-3.5 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                  />
                </div>

                {/* Age */}
                <div className="space-y-2 sm:space-y-3">
                  <label className="flex items-center gap-2 text-[12px] sm:text-[13px] font-semibold text-foreground">
                    <span className="text-brand-blue">👶</span> Age*
                  </label>
                  <input
                    name="age"
                    required
                    type="text"
                    placeholder="Enter kid's age"
                    className="w-full bg-background border border-border rounded-full px-5 sm:px-6 py-3.5 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                  />
                </div>

                {/* WhatsApp */}
                <div className="space-y-2 sm:space-y-3">
                  <label className="flex items-center gap-2 text-[12px] sm:text-[13px] font-semibold text-foreground">
                    <span className="text-brand-blue">📞</span> WhatsApp Number*
                  </label>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-2 px-3 sm:px-4 bg-surface border border-border rounded-full text-[12px] sm:text-sm whitespace-nowrap">
                      <img src="https://flagcdn.com/w40/in.png" alt="India" className="w-5 h-auto object-contain rounded-[2px]" /> +91
                    </div>
                    <input
                      name="whatsapp"
                      required
                      type="tel"
                      placeholder="Enter Number"
                      className="flex-1 bg-background border border-border rounded-full px-5 sm:px-6 py-3.5 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-2 sm:space-y-3">
                  <label className="flex items-center gap-2 text-[12px] sm:text-[13px] font-semibold text-foreground">
                    <span className="text-brand-blue">✉️</span> Email*
                  </label>
                  <input
                    name="email"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full bg-background border border-border rounded-full px-5 sm:px-6 py-3.5 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                  />
                </div>

                {/* Language */}
                <div className="space-y-2 sm:space-y-3">
                  <label className="flex items-center gap-2 text-[12px] sm:text-[13px] font-semibold text-foreground">
                    <span className="text-brand-blue">🔤</span> Language Preference*
                  </label>
                  <input
                    name="language"
                    required
                    type="text"
                    placeholder="Select language"
                    className="w-full bg-background border border-border rounded-full px-5 sm:px-6 py-3.5 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                  />
                </div>

                <div className="md:col-span-2 pt-4 sm:pt-8 flex justify-center">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto bg-cta-gradient text-white px-8 sm:px-12 py-3.5 sm:py-4 rounded-full text-sm sm:text-base font-bold shadow-[0_20px_40px_-10px_hsl(var(--brand-coral)/0.4)] hover:scale-[1.02] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                  >
                    {loading ? (
                      "Processing..."
                    ) : (
                      <>
                        Book Free Trial <span className="text-xl">→</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
};