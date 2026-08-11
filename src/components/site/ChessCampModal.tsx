import React, { useState, useEffect, useRef } from "react";
import { X, ChevronRight, ChevronLeft, CheckCircle, Loader2, Shield, Trophy } from "lucide-react";
import { toast } from "sonner";
import { saveCampRegistration } from "@/lib/camp";

// ─── Chess piece SVGs (inline for zero dependency) ────────────────────────────
const PIECES = {
  king:   "♔", queen:  "♕", rook:   "♖",
  bishop: "♗", knight: "♘", pawn:   "♙",
};

// ─── Animated chessboard background component ─────────────────────────────────
function ChessBoardPattern({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <div className="absolute inset-0" style={{
        backgroundImage: `
          linear-gradient(45deg, rgba(255,255,255,0.04) 25%, transparent 25%),
          linear-gradient(-45deg, rgba(255,255,255,0.04) 25%, transparent 25%),
          linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.04) 75%),
          linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.04) 75%)
        `,
        backgroundSize: "32px 32px",
        backgroundPosition: "0 0, 0 16px, 16px -16px, -16px 0px",
      }} />
    </div>
  );
}

// ─── Floating chess pieces decoration ────────────────────────────────────────
function FloatingPieces() {
  const pieces = [
    { piece: "♘", x: "8%",  y: "15%", delay: "0s",    size: "text-3xl", opacity: "opacity-10" },
    { piece: "♕", x: "88%", y: "8%",  delay: "0.8s",  size: "text-4xl", opacity: "opacity-10" },
    { piece: "♖", x: "5%",  y: "75%", delay: "1.6s",  size: "text-2xl", opacity: "opacity-10" },
    { piece: "♗", x: "92%", y: "65%", delay: "0.4s",  size: "text-3xl", opacity: "opacity-10" },
    { piece: "♙", x: "50%", y: "5%",  delay: "1.2s",  size: "text-xl",  opacity: "opacity-10" },
    { piece: "♔", x: "80%", y: "88%", delay: "2s",    size: "text-4xl", opacity: "opacity-10" },
  ];
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className={`absolute ${p.size} ${p.opacity} text-white select-none`}
          style={{
            left: p.x, top: p.y,
            animation: `chessPieceFloat 4s ease-in-out infinite`,
            animationDelay: p.delay,
          }}
        >
          {p.piece}
        </span>
      ))}
    </div>
  );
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

const INITIAL_FORM: FormData = {
  parentName: "", whatsapp: "", alternateNumber: "", email: "",
  studentName: "", dob: "", gender: "", age: "", level: "",
  city: "", chessExperience: "",
  preferredQuest: "", preferredTiming: "",
  learningGoals: [], howHeard: "", device: "", parentAssistance: "",
  infoConsent: false, commConsent: false,
};

const LEARNING_GOALS = [
  { emoji: "🧠", label: "Focus & concentration" },
  { emoji: "🧩", label: "Logical reasoning" },
  { emoji: "♟️", label: "Chess fundamentals" },
  { emoji: "🎯", label: "Calculation" },
  { emoji: "🗺️", label: "Strategic thinking" },
  { emoji: "🧠", label: "Memory" },
  { emoji: "😌", label: "Patience & calmness" },
  { emoji: "💪", label: "Confidence" },
  { emoji: "🔄", label: "Resilience after mistakes" },
  { emoji: "🏫", label: "Academic thinking/problem solving" },
  { emoji: "🏆", label: "Tournament preparation" },
  { emoji: "🎮", label: "Learn chess in a fun way" },
];

const ROOKIE_TIMINGS = [
  { id: "r1", label: "5:00 – 5:45 PM", days: "Mon · Wed · Fri" },
  { id: "r2", label: "5:45 – 6:30 PM", days: "Mon · Wed · Fri" },
  { id: "r3", label: "5:00 – 5:45 PM", days: "Tue · Thu · Sat" },
  { id: "r4", label: "5:45 – 6:30 PM", days: "Tue · Thu · Sat" },
];

const CHALLENGER_TIMINGS = [
  { id: "c1", label: "4:00 – 5:00 PM", days: "Mon · Wed · Fri" },
  { id: "c2", label: "4:00 – 5:00 PM", days: "Tue · Thu · Sat" },
];

const HOW_HEARD_OPTIONS = [
  "Instagram / Facebook", "WhatsApp", "Friend / Family referral",
  "School", "Google Search", "YouTube", "Other"
];

const STEP_META = [
  { icon: "👨‍👩‍👧", label: "Parent"   },
  { icon: "🎓",      label: "Student"  },
  { icon: "♟️",      label: "Batch"    },
  { icon: "✅",      label: "Confirm"  },
];

// ─── Razorpay ─────────────────────────────────────────────────────────────────
declare global { interface Window { Razorpay: any; } }

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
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
      headers: { "Content-Type": "application/json" },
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

// ─── Main Modal ───────────────────────────────────────────────────────────────
interface ChessCampModalProps { isOpen: boolean; onClose: () => void; }

export function ChessCampModal({ isOpen, onClose }: ChessCampModalProps) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [paying, setPaying] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [paymentId, setPaymentId] = useState("");
  const bodyRef = useRef<HTMLDivElement>(null);

  const TOTAL_STEPS = 4;
  const FEE = Number(import.meta.env.VITE_CAMP_FEE ?? 2999);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);

  useEffect(() => {
    if (!form.dob) return;
    const today = new Date(), birth = new Date(form.dob);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    setForm(f => ({ ...f, age: age > 0 ? age : "" }));
  }, [form.dob]);

  useEffect(() => {
    setForm(f => ({
      ...f, preferredTiming: "",
      preferredQuest: f.level === "Rookie" ? "Rookie Quest (Age 4–8)"
        : f.level === "Challenger" ? "Challenger Quest (Age 5–12)" : ""
    }));
  }, [form.level]);

  if (!isOpen) return null;

  const set = (field: keyof FormData, value: any) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: undefined }));
  };

  const toggleGoal = (label: string) => {
    setForm(f => ({
      ...f, learningGoals: f.learningGoals.includes(label)
        ? f.learningGoals.filter(g => g !== label)
        : [...f.learningGoals, label],
    }));
  };

  const inputCls = (field?: keyof FormData) =>
    `w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all bg-white/80 backdrop-blur-sm ${
      field && errors[field]
        ? "border-red-400 bg-red-50 text-red-900 placeholder:text-red-300"
        : "border-slate-200 text-slate-900 placeholder:text-slate-400 hover:border-slate-300"
    }`;

  const validateStep = (s: number): boolean => {
    const errs: Partial<Record<keyof FormData, string>> = {};
    if (s === 1) {
      if (!form.parentName.trim()) errs.parentName = "Parent name is required";
      if (!form.whatsapp.match(/^[6-9]\d{9}$/) && !form.whatsapp.match(/^\+\d{10,15}$/))
        errs.whatsapp = "Enter a valid WhatsApp number";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Enter a valid email";
    }
    if (s === 2) {
      if (!form.studentName.trim()) errs.studentName = "Student name is required";
      if (!form.dob) errs.dob = "Date of birth is required";
      if (!form.gender) errs.gender = "Please select a gender";
      if (!form.level) errs.level = "Please select a level";
      if (!form.city.trim()) errs.city = "City is required";
    }
    if (s === 3) {
      if (!form.preferredTiming) errs.preferredTiming = "Please select a batch time";
      if (form.learningGoals.length === 0) errs.learningGoals = "Select at least one goal";
    }
    if (s === 4) {
      if (!form.infoConsent) errs.infoConsent = "Please confirm your information";
      if (!form.commConsent) errs.commConsent = "Please consent to communication";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(s => Math.min(s + 1, TOTAL_STEPS));
      bodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const prevStep = () => {
    setStep(s => Math.max(s - 1, 1));
    bodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePayment = async () => {
    if (!validateStep(4)) return;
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
      setSubmitted(true); setPaying(false);
      toast.success("Registration successful! Check your WhatsApp.");
      return;
    }

    const loaded = await loadRazorpay();
    if (!loaded) { toast.error("Could not load payment gateway."); setPaying(false); return; }
    if (!keyId) { toast.error("Payment not configured. Contact support."); setPaying(false); return; }
    const rzp = new window.Razorpay({
      key: keyId, amount: FEE * 100, currency: "INR",
      name: "Imperial Chess World",
      description: `Chess Camp — ${form.preferredQuest}`,
      image: "/logo.png",
      prefill: { name: form.parentName, email: form.email, contact: form.whatsapp },
      notes: { student_name: form.studentName, level: form.level, batch: form.preferredTiming },
      theme: { color: "#f59e0b" },
      handler: async (response: { razorpay_payment_id: string }) => {
        const pid = response.razorpay_payment_id;
        setPaymentId(pid);
        await syncToSheet(form, pid);
        try {
          await saveCampRegistration(form, pid);
        } catch (err) {
          console.error("Failed to save to Supabase:", err);
        }
        setSubmitted(true); setPaying(false);
        toast.success("Registration successful! Check your WhatsApp.");
      },
      modal: { ondismiss: () => { setPaying(false); toast("Payment cancelled."); } },
    });
    rzp.open();
  };


  // ─── Success Screen ───────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4"
        style={{ background: "rgba(15,23,42,0.9)", backdropFilter: "blur(12px)" }}>
        <style>{`
          @keyframes chessPieceFloat { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-12px) rotate(3deg)} }
          @keyframes boardSpin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
          @keyframes confettiPiece { 0%{transform:translateY(-20px) rotate(0deg);opacity:1} 100%{transform:translateY(80px) rotate(720deg);opacity:0} }
          @keyframes glowPulse { 0%,100%{box-shadow:0 0 20px rgba(251,191,36,0.3)} 50%{box-shadow:0 0 40px rgba(251,191,36,0.7)} }
          @keyframes slideUp { from{transform:translateY(30px);opacity:0} to{transform:translateY(0);opacity:1} }
        `}</style>
        <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-0 max-w-md w-full shadow-2xl overflow-hidden border border-amber-500/20"
          style={{ animation: "slideUp 0.4s ease-out" }}>
          <ChessBoardPattern />
          <FloatingPieces />

          {/* Confetti chess pieces */}
          {["♟", "♚", "♛", "♜", "♝", "♞"].map((p, i) => (
            <span key={i} className="absolute text-amber-400 text-xl font-bold select-none"
              style={{
                left: `${10 + i * 15}%`, top: "-10px",
                animation: `confettiPiece 2s ease-in ${i * 0.2}s infinite`,
                opacity: 0,
              }}>{p}</span>
          ))}

          <div className="relative z-10 p-8 text-center">
            {/* Glowing trophy */}
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center mx-auto mb-5 shadow-2xl"
              style={{ animation: "glowPulse 2s ease-in-out infinite" }}>
              <Trophy size={44} className="text-white drop-shadow-lg" />
            </div>

            <div className="flex justify-center gap-1 mb-3">
              {["♔","♕","♖","♗","♘","♙"].map((p, i) => (
                <span key={i} className="text-amber-400 text-lg" style={{ animationDelay: `${i * 0.1}s` }}>{p}</span>
              ))}
            </div>

            <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Check! 🎉</h2>
            <p className="text-slate-300 text-sm mb-6 leading-relaxed">
              Welcome to the Imperial Chess World Camp,{" "}
              <strong className="text-amber-400">{form.studentName}</strong>!<br />
              Your move — we'll reach out on WhatsApp shortly.
            </p>

            {/* Details card */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-left space-y-2.5 text-sm mb-6 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-widest mb-3">
                <span>♟</span> Registration Confirmed
              </div>
              {[
                { label: "Quest", value: form.preferredQuest },
                { label: "Batch", value: form.preferredTiming },
                { label: "Payment ID", value: paymentId, mono: true },
              ].map(({ label, value, mono }) => (
                <div key={label} className="flex justify-between items-start gap-2">
                  <span className="text-slate-400 font-medium">{label}</span>
                  <span className={`text-white font-semibold text-right ${mono ? "font-mono text-xs text-slate-300" : ""}`}>{value}</span>
                </div>
              ))}
            </div>

            <button onClick={onClose}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 font-black text-sm uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-xl shadow-amber-500/30">
              Back to Board 👑
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Form Modal ───────────────────────────────────────────────────────────
  const timings = form.level === "Rookie" ? ROOKIE_TIMINGS
    : form.level === "Challenger" ? CHALLENGER_TIMINGS : [];

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center"
      style={{ background: "rgba(15,23,42,0.88)", backdropFilter: "blur(12px)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>

      <style>{`
        @keyframes chessPieceFloat { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-10px) rotate(2deg)} }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        @keyframes slideInUp { from{transform:translateY(40px);opacity:0} to{transform:translateY(0);opacity:1} }
        .chess-input:focus { box-shadow: 0 0 0 3px rgba(251,191,36,0.25); }
        .chess-scrollbar::-webkit-scrollbar { width: 4px; }
        .chess-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .chess-scrollbar::-webkit-scrollbar-thumb { background: rgba(251,191,36,0.3); border-radius: 99px; }
      `}</style>

      <div className="relative w-full max-w-2xl flex flex-col sm:rounded-3xl rounded-t-3xl overflow-hidden shadow-2xl border border-white/10"
        style={{ maxHeight: "95vh", background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)", animation: "slideInUp 0.35s ease-out" }}>

        {/* ── Decorative chessboard pattern ── */}
        <ChessBoardPattern />
        <FloatingPieces />

        {/* ── Top accent line ── */}
        <div className="relative z-10 h-1 bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500" />

        {/* ── HEADER ── */}
        <div className="relative z-10 px-5 sm:px-7 pt-5 pb-4 border-b border-white/8">

          {/* Logo row */}
          <div className="flex items-center gap-3 mb-4">
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-xl shadow-amber-500/30 flex-shrink-0">
              <span className="text-2xl text-white drop-shadow">♟</span>
              {/* Shine overlay */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-white/20 to-transparent" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-black text-white text-base leading-tight tracking-tight">
                Chess Camp Registration
              </h2>
              <p className="text-xs text-amber-400/80 font-semibold tracking-widest uppercase mt-0.5">
                Imperial Chess World · Summer 2025
              </p>
            </div>
            {/* Stats badge */}
            <div className="hidden sm:flex flex-col items-end mr-1">
              <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Seats left</span>
              <span className="text-lg font-black text-amber-400">12</span>
            </div>
            <button onClick={onClose}
              className="w-8 h-8 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all ml-1">
              <X size={15} className="text-slate-300" />
            </button>
          </div>

          {/* Step wizard */}
          <div className="flex items-center gap-0">
            {STEP_META.map((s, i) => {
              const n = i + 1;
              const done = n < step;
              const active = n === step;
              return (
                <React.Fragment key={n}>
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black transition-all duration-300 ${
                      done   ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/30"
                      : active ? "bg-gradient-to-br from-amber-400/20 to-orange-500/20 border-2 border-amber-400 text-amber-400"
                      : "bg-white/5 border border-white/10 text-slate-500"
                    }`}>
                      {done ? "✓" : s.icon}
                    </div>
                    <span className={`text-[9px] mt-1 font-bold uppercase tracking-wide ${active ? "text-amber-400" : done ? "text-amber-600" : "text-slate-600"}`}>
                      {s.label}
                    </span>
                  </div>
                  {i < STEP_META.length - 1 && (
                    <div className={`flex-1 h-px mx-2 mb-4 transition-all duration-500 ${n < step ? "bg-gradient-to-r from-amber-400 to-orange-500" : "bg-white/10"}`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* ── SCROLLABLE BODY ── */}
        <div ref={bodyRef} className="chess-scrollbar relative z-10 overflow-y-auto flex-1 px-5 sm:px-7 py-6 space-y-5">

          {/* ─── STEP 1: PARENT ─── */}
          {step === 1 && (
            <div className="space-y-5">
              <ChessStepHeader
                step={1} total={TOTAL_STEPS}
                title="Parent Details"
                subtitle="We'll reach you here about your child's chess journey"
                piece="♟"
              />

              {/* Info banner */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-amber-400/10 border border-amber-400/20">
                <span className="text-2xl">📱</span>
                <p className="text-xs text-amber-300 leading-relaxed">
                  We'll send batch updates, schedules, and progress reports on WhatsApp.
                </p>
              </div>

              <DarkField label="Parent / Guardian Name" error={errors.parentName} required>
                <input className={`${inputCls("parentName")} chess-input`}
                  placeholder="e.g. Priya Sharma"
                  value={form.parentName} onChange={e => set("parentName", e.target.value)} />
              </DarkField>

              <div className="grid grid-cols-2 gap-3">
                <DarkField label="WhatsApp Number" error={errors.whatsapp} required>
                  <input className={`${inputCls("whatsapp")} chess-input`} type="tel"
                    placeholder="9876543210"
                    value={form.whatsapp} onChange={e => set("whatsapp", e.target.value)} />
                </DarkField>
                <DarkField label="Alternate Number" error={errors.alternateNumber}>
                  <input className={`${inputCls("alternateNumber")} chess-input`} type="tel"
                    placeholder="Optional"
                    value={form.alternateNumber} onChange={e => set("alternateNumber", e.target.value)} />
                </DarkField>
              </div>

              <DarkField label="Email Address" error={errors.email} required>
                <input className={`${inputCls("email")} chess-input`} type="email"
                  placeholder="you@example.com"
                  value={form.email} onChange={e => set("email", e.target.value)} />
              </DarkField>

              <div className="grid grid-cols-2 gap-3">
                <DarkField label="Device for Online Class" error={errors.device}>
                  <select className={`${inputCls("device")} chess-input`}
                    value={form.device} onChange={e => set("device", e.target.value)}>
                    <option value="">Select device</option>
                    <option>Laptop / Desktop</option>
                    <option>Tablet (iPad / Android)</option>
                    <option>Smartphone only</option>
                  </select>
                </DarkField>
                <DarkField label="Parent Present During Class?" error={errors.parentAssistance}>
                  <select className={`${inputCls("parentAssistance")} chess-input`}
                    value={form.parentAssistance} onChange={e => set("parentAssistance", e.target.value)}>
                    <option value="">Select</option>
                    <option>Yes, always</option>
                    <option>Sometimes</option>
                    <option>Child is independent</option>
                  </select>
                </DarkField>
              </div>
            </div>
          )}

          {/* ─── STEP 2: STUDENT ─── */}
          {step === 2 && (
            <div className="space-y-5">
              <ChessStepHeader
                step={2} total={TOTAL_STEPS}
                title="Student Details"
                subtitle="Help us place your child in the perfect batch"
                piece="♞"
              />

              <DarkField label="Student Name" error={errors.studentName} required>
                <input className={`${inputCls("studentName")} chess-input`}
                  placeholder="Child's full name"
                  value={form.studentName} onChange={e => set("studentName", e.target.value)} />
              </DarkField>

              <div className="grid grid-cols-2 gap-3">
                <DarkField label="Date of Birth" error={errors.dob} required>
                  <input className={`${inputCls("dob")} chess-input`} type="date"
                    value={form.dob}
                    max={new Date().toISOString().split("T")[0]}
                    onChange={e => set("dob", e.target.value)} />
                </DarkField>
                <DarkField label="Age">
                  <div className="w-full px-4 py-3 rounded-xl border border-amber-400/30 bg-amber-400/5 text-sm text-amber-400 font-black flex items-center gap-2">
                    <span className="text-base">🎂</span>
                    {form.age !== "" ? `${form.age} years old` : "Auto-calculated"}
                  </div>
                </DarkField>
              </div>

              {/* Gender */}
              <DarkField label="Gender" error={errors.gender} required>
                <div className="flex gap-2">
                  {[
                    { val: "Boy",  icon: "♟", color: "from-blue-500/20 to-blue-600/20 border-blue-400" },
                    { val: "Girl", icon: "♛", color: "from-pink-500/20 to-pink-600/20 border-pink-400" },
                    { val: "Prefer not to say", icon: "♔", color: "from-purple-500/20 to-purple-600/20 border-purple-400" },
                  ].map(({ val, icon, color }) => (
                    <button key={val} type="button" onClick={() => set("gender", val)}
                      className={`flex-1 py-3 rounded-xl text-xs font-bold border-2 transition-all flex flex-col items-center gap-1 ${
                        form.gender === val
                          ? `bg-gradient-to-b ${color} text-white`
                          : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20"
                      }`}>
                      <span className="text-lg">{icon}</span>
                      <span>{val}</span>
                    </button>
                  ))}
                </div>
                {errors.gender && <p className="text-xs text-red-400 mt-1">{errors.gender}</p>}
              </DarkField>

              {/* Level Cards */}
              <DarkField label="Choose Your Quest" error={errors.level} required>
                <div className="grid grid-cols-1 gap-3">
                  <ChessLevelCard
                    selected={form.level === "Rookie"}
                    onClick={() => set("level", "Rookie")}
                    icon="🌱" badge="Rookie Quest"
                    title="For Beginners · Age 4–8"
                    subtitle="No chess experience needed! Fun, story-based fundamentals with interactive pieces."
                    features={["Piece names & moves", "Basic strategy", "Chess puzzles", "Fun games"]}
                    gradient="from-emerald-500/20 to-teal-600/20"
                    borderColor="border-emerald-400"
                    accentColor="text-emerald-400"
                    piece="♙♙♙"
                  />
                  <ChessLevelCard
                    selected={form.level === "Challenger"}
                    onClick={() => set("level", "Challenger")}
                    icon="⚔️" badge="Challenger Quest"
                    title="For Developing Players · Age 5–12"
                    subtitle="Sharpen tactics, deepen strategy, and prepare for tournaments."
                    features={["Tactical patterns", "Opening theory", "Endgame technique", "Tournament prep"]}
                    gradient="from-amber-500/20 to-orange-600/20"
                    borderColor="border-amber-400"
                    accentColor="text-amber-400"
                    piece="♟♟♟"
                  />
                </div>
                {errors.level && <p className="text-xs text-red-400 mt-1">{errors.level}</p>}
              </DarkField>

              <div className="grid grid-cols-2 gap-3">
                <DarkField label="City" error={errors.city} required>
                  <input className={`${inputCls("city")} chess-input`}
                    placeholder="e.g. Mumbai"
                    value={form.city} onChange={e => set("city", e.target.value)} />
                </DarkField>
                <DarkField label="Chess Experience" error={errors.chessExperience}>
                  <select className={`${inputCls("chessExperience")} chess-input`}
                    value={form.chessExperience} onChange={e => set("chessExperience", e.target.value)}>
                    <option value="">How long playing?</option>
                    <option>Never played before</option>
                    <option>Less than 6 months</option>
                    <option>6 months – 1 year</option>
                    <option>1–2 years</option>
                    <option>2+ years</option>
                  </select>
                </DarkField>
              </div>
            </div>
          )}

          {/* ─── STEP 3: BATCH + GOALS ─── */}
          {step === 3 && (
            <div className="space-y-6">
              <ChessStepHeader
                step={3} total={TOTAL_STEPS}
                title="Batch & Learning Goals"
                subtitle="Pick your schedule and what you want to master"
                piece="♜"
              />

              {/* Quest banner */}
              <div className={`relative overflow-hidden rounded-2xl p-4 border ${
                form.level === "Rookie"
                  ? "bg-gradient-to-r from-emerald-900/50 to-teal-900/50 border-emerald-500/30"
                  : "bg-gradient-to-r from-amber-900/50 to-orange-900/50 border-amber-500/30"
              }`}>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-5xl opacity-20 select-none">
                  {form.level === "Rookie" ? "🌱" : "⚔️"}
                </div>
                <p className={`text-sm font-black ${form.level === "Rookie" ? "text-emerald-400" : "text-amber-400"}`}>
                  {form.level === "Rookie" ? "🌱 Rookie Quest" : "⚔️ Challenger Quest"}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {form.level === "Rookie"
                    ? "Fun, interactive chess fundamentals for beginners aged 4–8."
                    : "Tactics & strategy for developing players aged 5–12."}
                </p>
              </div>

              {/* Batch time */}
              <div>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                  <span className="text-amber-400">⏰</span> Preferred Batch Time
                  <span className="text-red-400">*</span>
                </label>
                {timings.length === 0 ? (
                  <p className="text-sm text-slate-500 italic">← Go back and select a level first</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {timings.map(t => {
                      const sel = form.preferredTiming === `${t.label} · ${t.days}`;
                      return (
                        <button key={t.id} type="button"
                          onClick={() => set("preferredTiming", `${t.label} · ${t.days}`)}
                          className={`relative overflow-hidden text-left px-4 py-3.5 rounded-xl border-2 text-xs font-semibold transition-all ${
                            sel
                              ? "bg-gradient-to-br from-amber-400/20 to-orange-500/20 border-amber-400 text-white shadow-lg shadow-amber-500/20"
                              : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:bg-white/8"
                          }`}>
                          {sel && <div className="absolute top-2 right-2"><CheckCircle size={12} className="text-amber-400" /></div>}
                          <div className={`text-sm font-black mb-0.5 ${sel ? "text-amber-400" : "text-slate-300"}`}>
                            {t.label}
                          </div>
                          <div className={`text-[10px] uppercase tracking-wider ${sel ? "text-amber-400/70" : "text-slate-500"}`}>
                            {t.days}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
                {errors.preferredTiming && <p className="text-xs text-red-400 mt-2">{errors.preferredTiming}</p>}
              </div>

              {/* Learning Goals */}
              <div>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                  <span className="text-amber-400">♛</span> What would you like your child to improve?
                  <span className="text-red-400">*</span>
                </label>
                <p className="text-[11px] text-slate-500 mb-3">Select all that apply</p>
                <div className="grid grid-cols-2 gap-2">
                  {LEARNING_GOALS.map(({ emoji, label }) => {
                    const sel = form.learningGoals.includes(label);
                    return (
                      <button key={label} type="button" onClick={() => toggleGoal(label)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-medium text-left transition-all ${
                          sel
                            ? "bg-gradient-to-r from-amber-400/15 to-orange-500/15 border-amber-400/50 text-amber-300"
                            : "border-white/8 bg-white/3 text-slate-400 hover:border-white/15 hover:bg-white/5"
                        }`}>
                        <span className="text-base flex-shrink-0">{emoji}</span>
                        <span className="leading-tight flex-1">{label}</span>
                        {sel && <CheckCircle size={10} className="flex-shrink-0 text-amber-400" />}
                      </button>
                    );
                  })}
                </div>
                {errors.learningGoals && <p className="text-xs text-red-400 mt-2">{errors.learningGoals as string}</p>}
              </div>

              {/* How heard */}
              <div>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                  <span className="text-amber-400">🔍</span> How did you hear about us?
                </label>
                <div className="flex flex-wrap gap-2">
                  {HOW_HEARD_OPTIONS.map(opt => (
                    <button key={opt} type="button" onClick={() => set("howHeard", opt)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                        form.howHeard === opt
                          ? "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 border-transparent shadow-lg"
                          : "border-white/10 text-slate-400 hover:border-white/20"
                      }`}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ─── STEP 4: REVIEW + CONSENT ─── */}
          {step === 4 && (
            <div className="space-y-5">
              <ChessStepHeader
                step={4} total={TOTAL_STEPS}
                title="Review & Pay"
                subtitle="Almost checkmate! Confirm your details below"
                piece="♚"
              />

              {/* Chess-board summary card */}
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/3">
                {/* Mini chessboard header */}
                <div className="relative h-10 bg-gradient-to-r from-slate-800 to-slate-700 flex items-center px-4 gap-2 border-b border-white/10">
                  <span className="text-amber-400 text-sm font-black">♟ Registration Summary</span>
                  <span className="ml-auto text-slate-500 text-xs">{new Date().toLocaleDateString("en-IN")}</span>
                </div>
                <div className="p-4 space-y-2.5">
                  {[
                    { section: "Parent", rows: [
                      { label: "Name",      value: form.parentName },
                      { label: "WhatsApp",  value: form.whatsapp },
                      { label: "Email",     value: form.email },
                    ]},
                    { section: "Student", rows: [
                      { label: "Name",       value: form.studentName },
                      { label: "DOB",        value: form.dob },
                      { label: "Age",        value: form.age !== "" ? `${form.age} yrs` : "—" },
                      { label: "Gender",     value: form.gender },
                      { label: "City",       value: form.city },
                      { label: "Experience", value: form.chessExperience || "—" },
                    ]},
                    { section: "Camp", rows: [
                      { label: "Quest",  value: form.preferredQuest },
                      { label: "Batch",  value: form.preferredTiming },
                      { label: "Goals",  value: form.learningGoals.length > 0 ? `${form.learningGoals.length} selected` : "—" },
                    ]},
                  ].map(({ section, rows }) => (
                    <div key={section}>
                      <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-1.5">{section}</p>
                      {rows.map(({ label, value }) => (
                        <div key={label} className="flex justify-between items-start gap-3 text-xs py-1 border-b border-white/5">
                          <span className="text-slate-500 font-medium flex-shrink-0">{label}</span>
                          <span className="text-slate-200 font-semibold text-right truncate max-w-[55%]">{value || "—"}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Fee box */}
              <div className="relative overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-900/30 to-orange-900/30 p-5">
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-6xl opacity-10 select-none">♟</div>
                <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-1">Registration Fee</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-white">₹{FEE.toLocaleString("en-IN")}</span>
                  <span className="text-xs text-slate-400">/ child · all sessions included</span>
                </div>
                <div className="flex gap-3 mt-3">
                  {["Live sessions", "Recorded replays", "Coach feedback"].map(f => (
                    <span key={f} className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <CheckCircle size={10} /> {f}
                    </span>
                  ))}
                </div>
              </div>

              {/* Consents */}
              <div className="space-y-3">
                <DarkConsent id="infoConsent" checked={form.infoConsent}
                  onChange={v => set("infoConsent", v)} error={errors.infoConsent}
                  label="I confirm that all the information provided above is accurate and correct." />
                <DarkConsent id="commConsent" checked={form.commConsent}
                  onChange={v => set("commConsent", v)} error={errors.commConsent}
                  label="I consent to receiving communications (WhatsApp, Email) related to the Chess Camp, schedule updates, and learning resources from Imperial Chess World." />
              </div>

              {/* Security note */}
              <div className="flex items-center gap-2 text-xs text-slate-500 bg-white/3 rounded-xl px-4 py-2.5 border border-white/5">
                <Shield size={12} className="text-slate-500 flex-shrink-0" />
                <span>Payments secured by Razorpay. We never store card details.</span>
              </div>
            </div>
          )}
        </div>

        {/* ── FOOTER ── */}
        <div className="relative z-10 border-t border-white/8 px-5 sm:px-7 py-4 flex items-center gap-3 bg-slate-900/50 backdrop-blur-sm sm:rounded-b-3xl">
          {step > 1 && (
            <button onClick={prevStep}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/10 text-xs font-bold text-slate-400 hover:bg-white/5 hover:text-white transition-all">
              <ChevronLeft size={14} />
              Back
            </button>
          )}
          <div className="flex-1" />
          <span className="sm:hidden text-[10px] text-slate-500 font-bold uppercase tracking-widest">
            Step {step}/{TOTAL_STEPS}
          </span>
          {step < TOTAL_STEPS ? (
            <button onClick={nextStep}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 text-sm font-black uppercase tracking-wide shadow-xl shadow-amber-500/25 hover:opacity-90 active:scale-95 transition-all">
              Continue
              <ChevronRight size={15} />
            </button>
          ) : (
            <button onClick={handlePayment} disabled={paying}
              className="relative overflow-hidden flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 text-sm font-black uppercase tracking-wide shadow-xl shadow-amber-500/30 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              {paying ? (
                <><Loader2 size={15} className="animate-spin" /> Processing…</>
              ) : (
                <>♟ Pay ₹{FEE.toLocaleString("en-IN")} & Register</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function ChessStepHeader({ step, total, title, subtitle, piece }: {
  step: number; total: number; title: string; subtitle: string; piece: string;
}) {
  return (
    <div className="flex items-start gap-4 mb-2">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400/20 to-orange-500/20 border border-amber-400/30 flex items-center justify-center text-2xl flex-shrink-0">
        {piece}
      </div>
      <div>
        <p className="text-[10px] text-amber-400 font-black uppercase tracking-widest mb-0.5">
          Step {step} of {total}
        </p>
        <h3 className="text-xl font-black text-white tracking-tight">{title}</h3>
        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{subtitle}</p>
      </div>
    </div>
  );
}

function DarkField({ label, error, hint, required, children }: {
  label: string; error?: string; hint?: string; required?: boolean; children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
        {label}
        {required && <span className="text-red-400">*</span>}
        {hint && <span className="normal-case font-normal text-slate-500">· {hint}</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-400 flex items-center gap-1"><span>⚠</span>{error}</p>}
    </div>
  );
}

function ChessLevelCard({ selected, onClick, icon, badge, title, subtitle, features, gradient, borderColor, accentColor, piece }: {
  selected: boolean; onClick: () => void; icon: string; badge: string; title: string;
  subtitle: string; features: string[]; gradient: string; borderColor: string;
  accentColor: string; piece: string;
}) {
  return (
    <button type="button" onClick={onClick}
      className={`relative overflow-hidden w-full text-left px-5 py-4 rounded-2xl border-2 transition-all duration-300 ${
        selected
          ? `bg-gradient-to-br ${gradient} ${borderColor} shadow-xl`
          : "border-white/10 bg-white/3 hover:border-white/20 hover:bg-white/5"
      }`}>
      {/* Background piece watermark */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-5xl opacity-10 select-none font-bold">{piece}</div>

      <div className="flex items-start gap-3">
        <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all ${
          selected ? `${borderColor} bg-gradient-to-br ${gradient}` : "border-white/20"
        } flex items-center justify-center`}>
          {selected && <div className="w-2 h-2 rounded-full bg-white" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{icon}</span>
            <span className={`text-sm font-black ${selected ? accentColor : "text-slate-300"}`}>{badge}</span>
          </div>
          <p className="text-xs font-bold text-slate-400 mb-1">{title}</p>
          <p className="text-xs text-slate-500 leading-relaxed mb-2">{subtitle}</p>
          {selected && (
            <div className="flex flex-wrap gap-1.5">
              {features.map(f => (
                <span key={f} className={`text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/10 ${accentColor}`}>
                  ✓ {f}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}

function DarkConsent({ id, checked, onChange, label, error }: {
  id: string; checked: boolean; onChange: (v: boolean) => void; label: string; error?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex items-start gap-3 cursor-pointer group">
        <div
          className={`mt-0.5 w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all ${
            checked ? "bg-gradient-to-br from-amber-400 to-orange-500 border-amber-400" : "border-white/20 group-hover:border-amber-400/50"
          }`}
          onClick={() => onChange(!checked)}>
          {checked && (
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path d="M1 4L3.5 6.5L9 1" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
        <span className="text-xs text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors">{label}</span>
        <input id={id} type="checkbox" className="sr-only" checked={checked} onChange={e => onChange(e.target.checked)} />
      </label>
      {error && <p className="text-xs text-red-400 mt-1 ml-8 flex items-center gap-1"><span>⚠</span>{error}</p>}
    </div>
  );
}
