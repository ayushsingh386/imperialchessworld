import { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { Reveal } from "./Reveal";
import { saveEnquiry } from "@/lib/enquiry";

export const Contact = () => {
  const [msgEmail, setMsgEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const data = Object.fromEntries(formData.entries());

    const GOOGLE_SHEET_URL = "https://script.google.com/macros/s/AKfycbwu2azAtBRH0dDIfWcZ9mgCxbNVW0T-VaykP3iKna-2u4Z47-mLeX2zrguZB109WqGMZg/exec";

    try {
      setLoading(true);
      await fetch(GOOGLE_SHEET_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, formType: "Contact Us" }),
      });
      try {
        await saveEnquiry({
          form_type: "Contact Us",
          name: String(data.name || ""),
          email: String(data.email || ""),
          message: String(data.message || ""),
        });
      } catch (err) {
        console.error("Failed to save contact enquiry to Supabase:", err);
      }
      toast({ 
        title: "Message sent.", 
        description: "We'll be in touch with you within 24 hours." 
      });
      setMsgEmail("");
      setMsg("");
      (e.target as HTMLFormElement).reset();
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
    <section id="contact" className="py-24 sm:py-32 bg-background relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 relative z-10">
        <Reveal className="text-center mb-20">
          <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-black mb-5">Contact Us</p>
          <h2 className="text-4xl sm:text-5xl font-medium text-foreground leading-[1.1] tracking-tight uppercase">
            Let's start a conversation.
          </h2>
        </Reveal>

        <div className="grid lg:grid-cols-2 gap-16 items-start mb-16">
          <Reveal>
            <div className="space-y-12">
              <div className="flex gap-6">
                <div className="h-10 w-10 rounded-full bg-surface border border-border flex items-center justify-center shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-foreground">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground mb-1">Our Office</p>
                  <p className="text-sm font-medium text-foreground">B/107, Sai Sanman CHSL, Guru Nanak Nagar, Vasai West, Vasai-Virar, Maharashtra 401202</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="h-10 w-10 rounded-full bg-surface border border-border flex items-center justify-center shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-foreground">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground mb-1">Email Us</p>
                  <p className="text-sm font-medium text-foreground">imperialchessworld@gmail.com</p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={200}>
            <form onSubmit={handleSubmit} className="bg-surface rounded-3xl border border-border p-8 sm:p-10 space-y-6">
              <input
                name="name"
                required
                placeholder="Name"
                className="w-full bg-background border border-border rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
              <input
                name="email"
                required
                type="email"
                value={msgEmail}
                onChange={(e) => setMsgEmail(e.target.value)}
                placeholder="Email"
                className="w-full bg-background border border-border rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
              <textarea
                name="message"
                required
                rows={4}
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                placeholder="What are your chess goals?"
                className="w-full bg-background border border-border rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none transition-all"
              />
              <button 
                disabled={loading}
                className="w-full bg-cta-gradient text-white px-6 py-4 rounded-full text-sm font-medium shadow-lg hover:opacity-95 transition-all disabled:opacity-50"
              >
                {loading ? "Sending..." : "Send message"}
              </button>
            </form>
          </Reveal>
        </div>

        <Reveal delay={400}>
          <div className="w-full h-[400px] rounded-3xl overflow-hidden border border-border grayscale hover:grayscale-0 transition-all duration-700">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3763.671383790539!2d72.82652937510444!3d19.383366181885547!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7aec739fe309d%3A0x2bf2f41e2e86148a!2sImperial%20Chess%20World!5e0!3m2!1sen!2sin!4v1714815000000!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Imperial Chess World Location"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
};