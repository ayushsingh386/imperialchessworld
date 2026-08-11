import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { CheckCircle, Loader2, Shield } from "lucide-react";
import { toast } from "sonner";
import { saveCampRegistration } from "@/lib/camp";

// ─── Razorpay ─────────────────────────────────────────────────────────────────
declare global { interface Window { Razorpay: any; } }
function loadRazorpay(): Promise<boolean> {
  return new Promise(resolve => {
    if (window.Razorpay) { resolve(true); return; }
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true); s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

// ─── Google Sheet sync ────────────────────────────────────────────────────────
async function syncToSheet(data: FormData, paymentId: string) {
  const url = import.meta.env.VITE_GOOGLE_SHEET_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST", mode: "no-cors",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        parentName: data.parentName, whatsapp: data.whatsapp,
        alternateNumber: data.alternateNumber, email: data.email,
        studentName: data.studentName, dob: data.dob,
        gender: data.gender, age: data.age, city: data.city,
        chessExperience: data.chessExperience, currentLevel: data.level,
        preferredQuest: data.preferredQuest, preferredTiming: data.preferredTiming,
        device: data.device, parentAssistance: data.parentAssistance,
        learningGoals: data.learningGoals.join(", "),
        howHeard: data.howHeard,
        parentConsent: data.infoConsent ? "Yes" : "No",
        commConsent: data.commConsent ? "Yes" : "No",
        paymentId,
      }),
    });
  } catch (_) {}
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface FormData {
  parentName: string; whatsapp: string; alternateNumber: string; email: string;
  studentName: string; dob: string; gender: string; age: number | "";
  level: "Rookie" | "Challenger" | ""; city: string; chessExperience: string;
  preferredQuest: string; preferredTiming: string; learningGoals: string[];
  howHeard: string; device: string; parentAssistance: string;
  infoConsent: boolean; commConsent: boolean;
}

const INITIAL: FormData = {
  parentName: "", whatsapp: "", alternateNumber: "", email: "",
  studentName: "", dob: "", gender: "", age: "", level: "",
  city: "", chessExperience: "", preferredQuest: "", preferredTiming: "",
  learningGoals: [], howHeard: "", device: "", parentAssistance: "",
  infoConsent: false, commConsent: false,
};

const GOALS = [
  "🧠 Focus & concentration", "🧩 Logical reasoning", "♟️ Chess fundamentals",
  "🎯 Calculation", "🗺️ Strategic thinking", "🧠 Memory",
  "😌 Patience & calmness", "💪 Confidence", "🔄 Resilience after mistakes",
  "🏫 Academic thinking / problem solving", "🏆 Tournament preparation",
  "🎮 Learn chess in a fun way",
];

const ROOKIE_SLOTS = [
  { id: "r1", time: "5:00 – 5:45 PM", days: "Mon, Wed, Fri" },
  { id: "r2", time: "5:45 – 6:30 PM", days: "Mon, Wed, Fri" },
  { id: "r3", time: "5:00 – 5:45 PM", days: "Tue, Thu, Sat" },
  { id: "r4", time: "5:45 – 6:30 PM", days: "Tue, Thu, Sat" },
];

const CHALLENGER_SLOTS = [
  { id: "c1", time: "4:00 – 5:00 PM", days: "Mon, Wed, Fri" },
  { id: "c2", time: "4:00 – 5:00 PM", days: "Tue, Thu, Sat" },
];

const HOW_HEARD = [
  "Instagram / Facebook", "WhatsApp", "Friend / Family",
  "School", "Google Search", "YouTube", "Other",
];

// ─── Shared input style ───────────────────────────────────────────────────────
const inp = (err?: string) =>
  `w-full px-4 py-3 rounded-xl border text-sm text-gray-900 bg-white placeholder:text-gray-400 focus:outline-none transition-all ${
    err
      ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
      : "border-gray-200 hover:border-gray-300 focus:border-red-500 focus:ring-2 focus:ring-red-100"
  }`;

// ─── Label + Field wrapper ────────────────────────────────────────────────────
function F({ label, err, req, children }: {
  label: string; err?: string; req?: boolean; children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
        {label}{req && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {err && <p className="mt-1 text-xs text-red-500">{err}</p>}
    </div>
  );
}

// ─── Section divider ──────────────────────────────────────────────────────────
function SectionTitle({ piece, title, sub }: { piece: string; title: string; sub?: string }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <span className="text-2xl text-red-600 select-none leading-none">{piece}</span>
      <div>
        <h3 className="text-base font-black text-gray-900 tracking-tight">{title}</h3>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
      <div className="flex-1 h-px bg-gray-100 ml-2" />
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default function ChessCampPage() {
  const [form, setForm] = useState<FormData>(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [paying, setPaying] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [paymentId, setPaymentId] = useState("");

  const FEE = Number(import.meta.env.VITE_CAMP_FEE ?? 99);

  // Auto-calc age
  useEffect(() => {
    if (!form.dob) return;
    const today = new Date(), b = new Date(form.dob);
    let age = today.getFullYear() - b.getFullYear();
    if (today.getMonth() - b.getMonth() < 0 ||
      (today.getMonth() === b.getMonth() && today.getDate() < b.getDate())) age--;
    setForm(f => ({ ...f, age: age > 0 ? age : "" }));
  }, [form.dob]);

  // Reset timing when level changes
  useEffect(() => {
    setForm(f => ({
      ...f, preferredTiming: "",
      preferredQuest: f.level === "Rookie" ? "Rookie Quest (Age 4–8)"
        : f.level === "Challenger" ? "Challenger Quest (Age 5–12)" : "",
    }));
  }, [form.level]);

  const set = (field: keyof FormData, val: any) => {
    setForm(f => ({ ...f, [field]: val }));
    setErrors(e => ({ ...e, [field]: undefined }));
  };

  const toggleGoal = (label: string) =>
    setForm(f => ({
      ...f, learningGoals: f.learningGoals.includes(label)
        ? f.learningGoals.filter(g => g !== label)
        : [...f.learningGoals, label],
    }));

  // Full-form validation
  const validate = () => {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!form.parentName.trim()) e.parentName = "Required";
    if (!form.whatsapp.match(/^[6-9]\d{9}$/) && !form.whatsapp.match(/^\+\d{10,15}$/))
      e.whatsapp = "Enter a valid WhatsApp number";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    if (!form.studentName.trim()) e.studentName = "Required";
    if (!form.dob) e.dob = "Required";
    if (!form.gender) e.gender = "Please select";
    if (!form.level) e.level = "Please select a level";
    if (!form.city.trim()) e.city = "Required";
    if (!form.preferredTiming) e.preferredTiming = "Please select a batch time";
    if (form.learningGoals.length === 0) e.learningGoals = "Select at least one";
    if (!form.infoConsent) e.infoConsent = "Please confirm";
    if (!form.commConsent) e.commConsent = "Please consent";
    setErrors(e);
    if (Object.keys(e).length > 0) {
      // Scroll to first error
      const firstKey = Object.keys(e)[0];
      document.getElementById(`field-${firstKey}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setPaying(true);

    const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
    
    // Test Mode Bypass: If using a test key, process checkout immediately without Razorpay modal
    if (keyId && keyId.startsWith("rzp_test_")) {
      const mockId = `pay_test_${Math.random().toString(36).substring(2, 11)}`;
      setPaymentId(mockId);
      await syncToSheet(form, mockId);
      try {
        await saveCampRegistration(form, mockId);
      } catch (err) {
        console.error("Failed to save to Supabase:", err);
      }
      setPaying(false);
      toast.success("Test Mode: Success! Redirecting to WhatsApp...");
      setTimeout(() => {
        window.location.href = "https://chat.whatsapp.com/EebOWMm9Y7W27DCE2btiic";
      }, 1500);
      return;
    }

    const loaded = await loadRazorpay();
    if (!loaded) { toast.error("Payment gateway unavailable."); setPaying(false); return; }
    if (!keyId) { toast.error("Payment not configured. Please contact us."); setPaying(false); return; }
    new window.Razorpay({
      key: keyId, amount: FEE * 100, currency: "INR",
      name: "Imperial Chess World",
      description: `Online Monsoon Chess Camp 2026 — ${form.preferredQuest}`,
      prefill: { name: form.parentName, email: form.email, contact: form.whatsapp },
      theme: { color: "#dc2626" },
      handler: async (r: { razorpay_payment_id: string }) => {
        setPaymentId(r.razorpay_payment_id);
        await syncToSheet(form, r.razorpay_payment_id);
        try {
          await saveCampRegistration(form, r.razorpay_payment_id);
        } catch (err) {
          console.error("Failed to save to Supabase:", err);
        }
        setPaying(false);
        toast.success("Payment successful! Redirecting to WhatsApp...");
        setTimeout(() => {
          window.location.href = "https://chat.whatsapp.com/EebOWMm9Y7W27DCE2btiic";
        }, 1500);
      },
      modal: { ondismiss: () => setPaying(false) },
    }).open();
  };


  const slots = form.level === "Rookie" ? ROOKIE_SLOTS
    : form.level === "Challenger" ? CHALLENGER_SLOTS : [];

  // ─── Success ─────────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <main className="min-h-screen bg-white">
        <Nav />
        <div className="min-h-screen flex flex-col items-center justify-center px-4 py-24 text-center">
          <div className="w-20 h-20 rounded-3xl bg-red-600 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-red-200">
            <CheckCircle className="text-white" size={36} />
          </div>
          <p className="text-xs font-black text-red-500 uppercase tracking-widest mb-2">Registration Confirmed</p>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight mb-3">You're In! ♟</h1>
          <p className="text-gray-500 text-base max-w-sm mb-8 leading-relaxed">
            <strong className="text-gray-900">{form.studentName}</strong> is registered for the{" "}
            <strong className="text-red-600">Online Monsoon Chess Camp 2026</strong>{" "}({form.preferredQuest}).<br />
            We'll reach out on WhatsApp shortly.
          </p>
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 text-left w-full max-w-sm space-y-3 mb-8">
            {[
              ["Quest", form.preferredQuest],
              ["Batch Time", form.preferredTiming],
              ["WhatsApp", form.whatsapp],
              ["Payment ID", paymentId],
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between text-sm border-b border-gray-100 pb-2 last:border-0 last:pb-0">
                <span className="text-gray-400 font-medium">{label}</span>
                <span className={`text-gray-900 font-semibold text-right ${label === "Payment ID" ? "font-mono text-xs text-gray-500" : ""}`}>{val}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <Link to="/" className="px-6 py-3 rounded-xl border-2 border-gray-200 text-sm font-bold text-gray-700 hover:border-gray-400 transition-all">
              ← Home
            </Link>
            <a href="https://chat.whatsapp.com/EebOWMm9Y7W27DCE2btiic"
              target="_blank" rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl bg-green-500 text-white text-sm font-bold hover:bg-green-600 transition-all">
              Join WhatsApp Group ↗
            </a>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  // ─── Main form page (fully verified and scrollable) ────────────────────────
  return (
    <main className="min-h-screen bg-white text-gray-900 relative">
      <Nav />

      {/* ── Chess doodle background pieces (Fixed in layer z-0) ── */}
      <div className="pointer-events-none select-none fixed inset-0 z-0" aria-hidden="true">
        {/* Large faint pieces scattered in background */}
        <span className="absolute top-36 left-[2%] text-[130px] text-red-500/[0.08] font-serif leading-none hidden lg:block" style={{ transform: 'rotate(-15deg)' }}>♜</span>
        <span className="absolute top-1/3 right-[1%] text-[110px] text-slate-500/[0.08] font-serif leading-none hidden lg:block" style={{ transform: 'rotate(10deg)' }}>♝</span>
        <span className="absolute bottom-48 left-[3%] text-[100px] text-red-500/[0.08] font-serif leading-none hidden lg:block" style={{ transform: 'rotate(-8deg)' }}>♞</span>
        <span className="absolute bottom-32 right-[2%] text-[120px] text-slate-500/[0.08] font-serif leading-none hidden lg:block" style={{ transform: 'rotate(12deg)' }}>♟</span>
        <span className="absolute top-2/3 left-[45%] text-[90px] text-red-500/[0.08] font-serif leading-none hidden xl:block" style={{ transform: 'rotate(-5deg)' }}>♚</span>
      </div>

      {/* ── Hero Banner Image ── */}
      <div className="w-full bg-gray-50 border-b border-gray-100 relative z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-4">
          <div className="relative w-full overflow-hidden rounded-2xl sm:rounded-3xl shadow-[0_10px_30px_rgba(0,0,0,0.08)] border border-gray-200 bg-white aspect-[12/4.2]">
            <img
              src="/chess-camp-banner.png?v=3"
              alt="Online Monsoon Chess Camp 2026 Banner"
              className="w-full h-full object-cover block mx-auto"
              style={{ imageRendering: "-webkit-optimize-contrast" }}
            />
          </div>
        </div>
      </div>

      {/* ── Two-column layout ── */}
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-16 items-start z-10">

        {/* ── LEFT: Sidebar info ── */}
        <aside className="lg:col-span-1 space-y-8 lg:sticky lg:top-28 bg-white border border-gray-200 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] relative z-10">
          {/* Camp details */}
          <div>
            <p className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-4">Camp Details</p>
            <div className="space-y-4">
              {[
                { piece: "🌱", label: "Rookie Quest", sub: "Beginners · Age 4–8" },
                { piece: "⚔️", label: "Challenger Quest", sub: "Developing · Age 5–12" },
                { piece: "📅", label: "Flexible Batches", sub: "Mon, Wed, Fri or Tue, Thu, Sat" },
                { piece: "👨‍🏫", label: "FIDE Certified Coaches", sub: "Personalised attention" },
                { piece: "📱", label: "WhatsApp Updates", sub: "Progress & schedule alerts" },
              ].map(({ piece, label, sub }) => (
                <div key={label} className="flex items-start gap-3">
                  <span className="text-xl mt-0.5 flex-shrink-0">{piece}</span>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{label}</p>
                    <p className="text-xs text-gray-400">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fee */}
          <div className="bg-black rounded-2xl p-6 text-white relative overflow-hidden">
            <span className="absolute right-3 bottom-0 text-7xl text-white/[0.06] select-none leading-none font-serif">♟</span>
            <span className="absolute left-2 top-2 text-4xl text-red-900/40 select-none leading-none font-serif">♚</span>
            <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-1">Registration Fee</p>
            <p className="text-4xl font-black mb-0.5">₹{FEE.toLocaleString("en-IN")}</p>
            <p className="text-gray-400 text-xs">All sessions included </p>
          </div>

          {/* Chess doodle — row of pieces + mini board */}
          <div className="space-y-4">
            <div className="flex gap-2 text-gray-300 text-xl select-none">
              {["♔","♕","♖","♗","♘","♙"].map(p => <span key={p} className="hover:text-red-400 transition-colors cursor-default">{p}</span>)}
            </div>
            {/* Mini chessboard doodle */}
            <div className="grid grid-cols-4 gap-0.5 w-20">
              {Array.from({ length: 16 }).map((_, i) => (
                <div key={i} className={`w-5 h-5 rounded-sm ${ (Math.floor(i / 4) + i) % 2 === 0 ? 'bg-gray-900' : 'bg-gray-100'}`} />
              ))}
            </div>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Imperial Chess World</p>
          </div>
        </aside>

        {/* ── RIGHT: Scrollable form ── */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.02)] relative z-10">
          <div className="space-y-10">

            {/* ── Section 1: Parent ── */}
            <div>
              <SectionTitle piece="♟" title="Parent Details" sub="We'll contact you here about your child's camp" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div id="field-parentName">
                  <F label="Parent / Guardian Name" err={errors.parentName} req>
                    <input className={inp(errors.parentName)} placeholder="Priya Sharma"
                      value={form.parentName} onChange={e => set("parentName", e.target.value)} />
                  </F>
                </div>
                <div id="field-email">
                  <F label="Email Address" err={errors.email} req>
                    <input className={inp(errors.email)} type="email" placeholder="you@example.com"
                      value={form.email} onChange={e => set("email", e.target.value)} />
                  </F>
                </div>
                <div id="field-whatsapp">
                  <F label="WhatsApp Number" err={errors.whatsapp} req>
                    <input className={inp(errors.whatsapp)} type="tel" placeholder="9876543210"
                      value={form.whatsapp} onChange={e => set("whatsapp", e.target.value)} />
                  </F>
                </div>
                <div id="field-alternateNumber">
                  <F label="Alternate Number (optional)">
                    <input className={inp()} type="tel" placeholder="—"
                      value={form.alternateNumber} onChange={e => set("alternateNumber", e.target.value)} />
                  </F>
                </div>
                <div id="field-device">
                  <F label="Device for Online Class">
                    <select className={inp()} value={form.device} onChange={e => set("device", e.target.value)}>
                      <option value="">Select</option>
                      <option>Laptop / Desktop</option>
                      <option>Tablet (iPad / Android)</option>
                      <option>Smartphone only</option>
                    </select>
                  </F>
                </div>
                <div id="field-parentAssistance">
                  <F label="Parent Present During Class?">
                    <select className={inp()} value={form.parentAssistance} onChange={e => set("parentAssistance", e.target.value)}>
                      <option value="">Select</option>
                      <option>Yes, always</option>
                      <option>Sometimes</option>
                      <option>Child is independent</option>
                    </select>
                  </F>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-100" />

            {/* ── Section 2: Student ── */}
            <div>
              <SectionTitle piece="♞" title="Student Details" sub="Help us place your child in the right batch" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div id="field-studentName">
                  <F label="Child's Full Name" err={errors.studentName} req>
                    <input className={inp(errors.studentName)} placeholder="Arjun Sharma"
                      value={form.studentName} onChange={e => set("studentName", e.target.value)} />
                  </F>
                </div>
                <div id="field-city">
                  <F label="City" err={errors.city} req>
                    <input className={inp(errors.city)} placeholder="Mumbai"
                      value={form.city} onChange={e => set("city", e.target.value)} />
                  </F>
                </div>
                <div id="field-dob">
                  <F label="Date of Birth" err={errors.dob} req>
                    <input className={inp(errors.dob)} type="date"
                      value={form.dob} max={new Date().toISOString().split("T")[0]}
                      onChange={e => set("dob", e.target.value)} />
                  </F>
                </div>
                <div>
                  <F label="Age">
                    <div className={`${inp()} text-gray-500 select-none`}>
                      {form.age !== "" ? `${form.age} years old` : "Calculated from date of birth"}
                    </div>
                  </F>
                </div>
              </div>

              {/* Gender */}
              <div className="mt-4" id="field-gender">
                <F label="Gender" err={errors.gender} req>
                  <div className="flex gap-2 mt-1">
                    {["Boy", "Girl", "Prefer not to say"].map(g => (
                      <button key={g} type="button" onClick={() => set("gender", g)}
                        className={`flex-1 py-2.5 text-sm font-semibold rounded-xl border transition-all ${
                          form.gender === g
                            ? "border-red-500 bg-red-50 text-red-700"
                            : "border-gray-200 text-gray-500 hover:border-gray-300"
                        }`}>
                        {g}
                      </button>
                    ))}
                  </div>
                </F>
              </div>

              {/* Level */}
              <div className="mt-4" id="field-level">
                <F label="Quest Level" err={errors.level} req>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
                    {[
                      { val: "Rookie",     icon: "🌱", name: "Rookie Quest",     age: "Age 4–8 · Beginners" },
                      { val: "Challenger", icon: "⚔️", name: "Challenger Quest", age: "Age 5–12 · Intermediate" },
                    ].map(({ val, icon, name, age }) => (
                      <button key={val} type="button" onClick={() => set("level", val as any)}
                        className={`flex items-center gap-3 px-4 py-4 rounded-xl border-2 text-left transition-all ${
                          form.level === val
                            ? "border-red-500 bg-red-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}>
                        <span className="text-2xl flex-shrink-0">{icon}</span>
                        <div>
                          <p className={`text-sm font-bold ${form.level === val ? "text-red-700" : "text-gray-800"}`}>{name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{age}</p>
                        </div>
                        {form.level === val && <CheckCircle size={16} className="text-red-500 ml-auto flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                </F>
              </div>

              <div className="mt-4">
                <F label="Chess Experience">
                  <select className={inp()} value={form.chessExperience}
                    onChange={e => set("chessExperience", e.target.value)}>
                    <option value="">How long has your child been playing?</option>
                    <option>Never played before</option>
                    <option>Less than 6 months</option>
                    <option>6 months – 1 year</option>
                    <option>1–2 years</option>
                    <option>2+ years</option>
                  </select>
                </F>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-100" />

            {/* ── Section 3: Batch ── */}
            <div>
              <SectionTitle piece="♜" title="Batch Selection" sub="Pick a time that works best for your child" />

              <div className="mb-6" id="field-preferredTiming">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  {form.level ? `${form.level === "Rookie" ? "Rookie Quest" : "Challenger Quest"} — Available Slots` : "Select a level above to see available slots"}
                  <span className="text-red-500 ml-0.5">*</span>
                </p>
                {slots.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {slots.map(s => {
                      const val = `${s.time} · ${s.days}`;
                      const sel = form.preferredTiming === val;
                      return (
                        <button key={s.id} type="button" onClick={() => set("preferredTiming", val)}
                          className={`flex items-center justify-between px-4 py-3.5 rounded-xl border-2 text-left transition-all ${
                            sel
                              ? "border-red-500 bg-red-50"
                              : "border-gray-200 hover:border-gray-300"
                          }`}>
                          <div>
                            <p className={`text-sm font-bold ${sel ? "text-red-700" : "text-gray-800"}`}>{s.time}</p>
                            <p className={`text-xs mt-0.5 ${sel ? "text-red-500" : "text-gray-400"}`}>{s.days}</p>
                          </div>
                          {sel && <CheckCircle size={14} className="text-red-500 flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 italic py-2">← Choose a quest level above first</p>
                )}
                {errors.preferredTiming && <p className="mt-2 text-xs text-red-500">{errors.preferredTiming}</p>}
              </div>

              {/* Goals */}
              <div id="field-learningGoals">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                  What would you like your child to improve?<span className="text-red-500 ml-0.5">*</span>
                </p>
                <p className="text-xs text-gray-400 mb-3">Select all that apply</p>
                <div className="grid grid-cols-2 gap-2">
                  {GOALS.map(g => {
                    const sel = form.learningGoals.includes(g);
                    return (
                      <button key={g} type="button" onClick={() => toggleGoal(g)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-medium text-left transition-all ${
                          sel
                            ? "border-red-400 bg-red-50 text-red-700"
                            : "border-gray-200 text-gray-600 hover:border-gray-300"
                        }`}>
                        <span className="flex-1 leading-tight">{g}</span>
                        {sel && <CheckCircle size={10} className="text-red-500 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {errors.learningGoals && <p className="mt-2 text-xs text-red-500">{errors.learningGoals as string}</p>}
              </div>

              {/* How heard */}
              <div className="mt-6">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">How did you hear about us?</p>
                <div className="flex flex-wrap gap-2">
                  {HOW_HEARD.map(opt => (
                    <button key={opt} type="button" onClick={() => set("howHeard", opt)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                        form.howHeard === opt
                          ? "border-gray-900 bg-gray-900 text-white"
                          : "border-gray-200 text-gray-600 hover:border-gray-400"
                      }`}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-100" />

            {/* ── Section 4: Consent + Pay ── */}
            <div>
              <SectionTitle piece="♛" title="Confirm & Pay" sub="Review your details and complete registration" />

              {/* Quick summary */}
              <div className="bg-gray-50 rounded-2xl border border-gray-200 p-5 mb-6 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                {[
                  ["Parent", form.parentName || "—"],
                  ["WhatsApp", form.whatsapp || "—"],
                  ["Student", form.studentName || "—"],
                  ["Age", form.age !== "" ? `${form.age} yrs` : "—"],
                  ["Quest", form.preferredQuest || "—"],
                  ["Batch", form.preferredTiming || "—"],
                ].map(([l, v]) => (
                  <div key={l} className="flex flex-col">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">{l}</span>
                    <span className="font-semibold text-gray-900 truncate">{v}</span>
                  </div>
                ))}
              </div>

              {/* Consents */}
              <div className="space-y-4 mb-6">
                {[
                  {
                    id: "infoConsent", checked: form.infoConsent,
                    onChange: (v: boolean) => set("infoConsent", v),
                    err: errors.infoConsent,
                    text: "I confirm that all the information provided is accurate and correct.",
                  },
                  {
                    id: "commConsent", checked: form.commConsent,
                    onChange: (v: boolean) => set("commConsent", v),
                    err: errors.commConsent,
                    text: "I consent to receiving communications (WhatsApp, Email) about the Chess Camp from Imperial Chess World.",
                  },
                ].map(({ id, checked, onChange, err, text }) => (
                  <div key={id} id={`field-${id}`}>
                    <label htmlFor={id} className="flex items-start gap-3 cursor-pointer group select-none">
                      <div
                        className={`mt-0.5 w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                          checked ? "bg-red-600 border-red-600" : "border-gray-300 group-hover:border-red-400"
                        }`}
                      >
                        {checked && (
                          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                            <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </div>
                      <span className="text-sm text-gray-600 leading-relaxed">{text}</span>
                      <input id={id} type="checkbox" className="sr-only" checked={checked} onChange={e => onChange(e.target.checked)} />
                    </label>
                    {err && <p className="mt-1 text-xs text-red-500 ml-8">{err}</p>}
                  </div>
                ))}
              </div>

              {/* Pay button */}
              <button onClick={handleSubmit} disabled={paying}
                className="w-full py-4 rounded-xl bg-red-600 text-white text-sm font-black uppercase tracking-wide hover:bg-red-700 active:scale-[0.99] transition-all shadow-lg shadow-red-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {paying
                  ? <><Loader2 size={16} className="animate-spin" /> Processing…</>
                  : <>♟ Pay ₹{FEE.toLocaleString("en-IN")} &amp; Register</>
                }
              </button>

              <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-400">
                <Shield size={12} />
                Payments secured by Razorpay. We never store card details.
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
