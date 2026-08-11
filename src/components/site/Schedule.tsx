import { useState, useRef, useEffect, type FormEvent } from "react";
import { toast } from "@/hooks/use-toast";
import { Reveal } from "./Reveal";
import { WORLD_DATA, type CountryData } from "@/data/worldData";
import { saveEnquiry } from "@/lib/enquiry";

/* ──────────────────────────────────────────────
   Types
────────────────────────────────────────────── */
type DropdownOption = { label: string; value: string; icon?: string };

const LEVELS: DropdownOption[] = [
  { label: "New to Chess (Complete Beginner)", value: "new_to_chess", icon: "🌱" },
  { label: "Beginner", value: "beginner", icon: "♟️" },
  { label: "Intermediate", value: "intermediate", icon: "⚔️" },
  { label: "Advanced", value: "advanced", icon: "♛" },
];

/* ──────────────────────────────────────────────
   Custom Searchable Dropdown Component
────────────────────────────────────────────── */
interface SearchableDropdownProps {
  id: string;
  name: string;
  placeholder: string;
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  icon?: string;
  showAlphaBar?: boolean; // show A–Z shortcut filter
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const SearchableDropdown = ({
  id,
  name,
  placeholder,
  options,
  value,
  onChange,
  required = false,
  disabled = false,
  icon,
  showAlphaBar = false,
}: SearchableDropdownProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [alphaFilter, setAlphaFilter] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selected = options.find((o) => o.value === value);

  // Active letters (which letters have at least one option)
  const activeLetters = new Set(
    options.map((o) => o.label[0]?.toUpperCase()).filter(Boolean)
  );

  const filtered = options.filter((o) => {
    const matchesSearch = o.label.toLowerCase().includes(search.toLowerCase());
    const matchesAlpha = alphaFilter
      ? o.label.toUpperCase().startsWith(alphaFilter)
      : true;
    return matchesSearch && matchesAlpha;
  });

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
        setAlphaFilter("");
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Scroll list to top whenever filter changes
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [search, alphaFilter]);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
    setSearch("");
    setAlphaFilter("");
  };

  const handleToggle = () => {
    if (disabled) return;
    setOpen((prev) => !prev);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const toggleAlpha = (letter: string) => {
    setAlphaFilter((prev) => (prev === letter ? "" : letter));
    setSearch("");
    if (listRef.current) listRef.current.scrollTop = 0;
  };

  return (
    <div ref={containerRef} className="relative w-full" id={id}>
      {/* Hidden real input for form submission */}
      <input type="hidden" name={name} value={value} required={required} />

      {/* Trigger button */}
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className={`w-full flex items-center justify-between gap-2 bg-background border border-border rounded-full px-4 sm:px-6 py-3 sm:py-4 text-sm text-left transition-all shadow-sm
          ${open ? "ring-2 ring-black/10 border-black/20" : "hover:border-black/20"}
          ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}
          ${!value ? "text-muted-foreground" : "text-foreground"}`}
      >
        <span className="flex items-center gap-2 truncate">
          {selected ? (
            <>
              {selected.icon && <span className="text-base flex-shrink-0">{selected.icon}</span>}
              <span className="truncate">{selected.label}</span>
            </>
          ) : (
            <span className="truncate">{icon ? `${icon} ` : ""}{placeholder}</span>
          )}
        </span>
        <svg
          className={`w-4 h-4 flex-shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute z-50 mt-2 w-full bg-card border border-border rounded-2xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.18)] overflow-visible">
          {/* Search box */}
          <div className="p-2 border-b border-border">
            <div className="flex items-center gap-2 bg-background border border-border rounded-full px-4 py-2">
              <svg className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setAlphaFilter(""); }}
                placeholder="Search..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              {(search || alphaFilter) && (
                <button type="button" onClick={() => { setSearch(""); setAlphaFilter(""); }} className="text-muted-foreground hover:text-foreground">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* A–Z shortcut bar */}
          {showAlphaBar && (
            <div
              data-lenis-prevent
              className="flex flex-wrap gap-0.5 px-2 py-1.5 border-b border-border bg-background/60"
              style={{ overscrollBehavior: "contain" }}
            >
              {ALPHABET.map((letter) => {
                const active = activeLetters.has(letter);
                const selected = alphaFilter === letter;
                return (
                  <button
                    key={letter}
                    type="button"
                    disabled={!active}
                    onClick={() => toggleAlpha(letter)}
                    className={`w-6 h-6 rounded text-[10px] font-bold transition-all
                      ${selected
                        ? "bg-foreground text-background"
                        : active
                          ? "hover:bg-black/8 text-foreground"
                          : "text-muted-foreground/30 cursor-default"
                      }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
          )}

          {/* Options list */}
          <ul
            ref={listRef}
            data-lenis-prevent
            className="max-h-48 overflow-y-auto rounded-b-2xl"
            style={{ scrollbarWidth: "thin", scrollbarColor: "hsl(var(--border)) transparent", overscrollBehavior: "contain" }}
          >
            {filtered.length === 0 ? (
              <li className="px-4 py-3 text-sm text-muted-foreground text-center">No results found</li>
            ) : (
              filtered.map((opt) => (
                <li key={opt.value}>
                  <button
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left transition-colors
                      ${opt.value === value ? "bg-black/5 font-semibold text-foreground" : "hover:bg-black/[0.03] text-foreground"}`}
                  >
                    {opt.icon && <span className="text-base flex-shrink-0">{opt.icon}</span>}
                    <span className="truncate">{opt.label}</span>
                    {opt.value === value && (
                      <svg className="w-3.5 h-3.5 ml-auto flex-shrink-0 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

/* ──────────────────────────────────────────────
   Phone Code Dropdown
────────────────────────────────────────────── */
interface PhoneDropdownProps {
  value: string;
  onChange: (val: string) => void;
}

const PhoneCodeDropdown = ({ value, onChange }: PhoneDropdownProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = WORLD_DATA.find((c) => c.phoneCode === value) ?? WORLD_DATA.find((c) => c.code === "IN")!;

  const filtered = WORLD_DATA.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phoneCode.includes(search)
  );

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((p) => !p);
          setTimeout(() => inputRef.current?.focus(), 50);
        }}
        className={`flex items-center gap-1.5 px-2.5 sm:px-4 bg-surface border border-border rounded-full text-xs sm:text-sm whitespace-nowrap h-full min-h-[48px] sm:min-h-[58px] transition-all
          ${open ? "ring-2 ring-black/10 border-black/20" : "hover:border-black/20"}`}
      >
        <span className="text-xl">{selected.flag}</span>
        <span className="font-medium">{selected.phoneCode}</span>
        <svg className={`w-3 h-3 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-50 mt-2 left-0 w-64 bg-card border border-border rounded-2xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.18)] overflow-visible">
          <div className="p-2 border-b border-border">
            <div className="flex items-center gap-2 bg-background border border-border rounded-full px-4 py-2">
              <svg className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Country or code..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
          </div>
          <ul data-lenis-prevent className="max-h-52 overflow-y-auto rounded-b-2xl" style={{ scrollbarWidth: "thin", scrollbarColor: "hsl(var(--border)) transparent", overscrollBehavior: "contain" }}>
            {filtered.map((c) => (
              <li key={c.code}>
                <button
                  type="button"
                  onClick={() => { onChange(c.phoneCode); setOpen(false); setSearch(""); }}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left transition-colors
                    ${c.phoneCode === value ? "bg-black/5 font-semibold" : "hover:bg-black/[0.03]"}`}
                >
                  <span className="text-base flex-shrink-0">{c.flag}</span>
                  <span className="truncate text-foreground">{c.name}</span>
                  <span className="ml-auto flex-shrink-0 text-muted-foreground text-xs">{c.phoneCode}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

/* ──────────────────────────────────────────────
   Field Wrapper
────────────────────────────────────────────── */
const Field = ({
  emoji,
  label,
  emojiColor = "text-brand-blue",
  children,
}: {
  emoji: string;
  label: string;
  emojiColor?: string;
  children: React.ReactNode;
}) => (
  <div className="space-y-2 sm:space-y-3">
    <label className="flex items-center gap-2 text-[12px] sm:text-[13px] font-semibold text-foreground">
      <span className={emojiColor}>{emoji}</span> {label}
    </label>
    {children}
  </div>
);

/* ──────────────────────────────────────────────
   Main Schedule Component
────────────────────────────────────────────── */
export const Schedule = () => {
  const [confirmed, setConfirmed] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  // Interlinking state
  const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(null);
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedTimezone, setSelectedTimezone] = useState("");
  const [selectedPhoneCode, setSelectedPhoneCode] = useState("+91");
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [otherLanguage, setOtherLanguage] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");

  /* ── Derived options ── */
  const countryOptions: DropdownOption[] = WORLD_DATA.map((c) => ({
    label: c.name,
    value: c.code,
    icon: c.flag,
  }));

  const cityOptions: DropdownOption[] =
    selectedCountry?.cities.map((city) => ({ label: city, value: city })) ?? [];

  const timezoneOptions: DropdownOption[] =
    selectedCountry?.timezones.map((tz) => ({ label: tz, value: tz })) ?? [];



  /* ── Handlers ── */
  const handleCountryChange = (code: string) => {
    const country = WORLD_DATA.find((c) => c.code === code) ?? null;
    setSelectedCountry(country);
    setSelectedCity("");
    // Auto-set timezone if only one option
    if (country && country.timezones.length === 1) {
      setSelectedTimezone(country.timezones[0]);
    } else {
      setSelectedTimezone("");
    }
    // Auto-set phone code to match selected country
    if (country) {
      setSelectedPhoneCode(country.phoneCode);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const data = Object.fromEntries(formData.entries());

    const GOOGLE_SHEET_URL =
      "https://script.google.com/macros/s/AKfycbwu2azAtBRH0dDIfWcZ9mgCxbNVW0T-VaykP3iKna-2u4Z47-mLeX2zrguZB109WqGMZg/exec";

    try {
      setLoading(true);
      await fetch(GOOGLE_SHEET_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, formType: "Free Trial Booking" }),
      });
      try {
        const fullWhatsapp = `${String(data.phoneCode || "")}${String(data.whatsapp || "")}`;
        await saveEnquiry({
          form_type: "Free Trial Booking",
          name: String(data.parentName || ""),
          email: String(data.email || ""),
          whatsapp: fullWhatsapp,
          kid_name: String(data.kidName || ""),
          age: data.age ? Number(data.age) : null,
          level: String(data.level || ""),
          country: String(data.country || ""),
          city: String(data.city || ""),
          timezone: String(data.timezone || ""),
          language: String(data.language || ""),
        });
      } catch (err) {
        console.error("Failed to save trial booking enquiry to Supabase:", err);
      }
      setConfirmed(true);
      toast({
        title: "Trial lesson booked",
        description: "A coach will confirm the session within 24 hours.",
      });
    } catch (error) {
      console.error("Error!", error);
      toast({
        title: "Error",
        description: "Something went wrong. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };


  return (
    <section id="schedule" className="py-24 sm:py-32 bg-background relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 relative z-10">
        <Reveal className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-4 flex-wrap">
            <span className="text-xl sm:text-2xl">♞</span>
            <h2 className="text-2xl sm:text-4xl font-bold text-brand-coral uppercase tracking-tight text-center">
              Book a Free Trial
            </h2>
            <span className="text-xl sm:text-2xl">🏰</span>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground font-medium">
            Welcome! Please fill out this form to confirm your booking.
          </p>
          <p className="mt-2 text-[12px] sm:text-sm font-semibold max-w-md mx-auto">
            <span className="text-destructive">Note:</span> We will only communicate by{" "}
            <span className="font-bold underline">WhatsApp</span>, so please provide your
            WhatsApp number.
          </p>
        </Reveal>

        <Reveal delay={200}>
          <div className="rounded-[1.25rem] sm:rounded-[2.5rem] border border-border bg-card p-4 sm:p-12 shadow-[0_40px_100px_-40px_hsl(var(--foreground)/0.15)] overflow-visible">
            {confirmed ? (
              <div className="text-center py-12">
                <div className="mx-auto h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-cta-gradient flex items-center justify-center text-white mb-8">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
                <h3 className="text-xl sm:text-2xl font-medium text-foreground uppercase tracking-tight">
                  Request Received!
                </h3>
                <p className="mt-4 text-sm sm:text-base text-muted-foreground font-normal max-w-sm mx-auto">
                  We'll contact you via WhatsApp to finalize your free trial.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-x-12 gap-y-6 sm:gap-y-8">

                {/* ── Country ── */}
                <Field emoji="🌍" label="Country*" emojiColor="text-black">
                  <SearchableDropdown
                    id="field-country"
                    name="country"
                    placeholder="Select Country"
                    options={countryOptions}
                    value={selectedCountry?.code ?? ""}
                    onChange={handleCountryChange}
                    required
                  />
                </Field>

                {/* ── City ── */}
                <Field emoji="🏢" label="City*">
                  <SearchableDropdown
                    id="field-city"
                    name="city"
                    placeholder={selectedCountry ? "Select City" : "Select country first"}
                    options={cityOptions}
                    value={selectedCity}
                    onChange={setSelectedCity}
                    required
                    disabled={!selectedCountry}
                  />
                </Field>

                {/* ── Timezone ── */}
                <Field emoji="🕒" label="Timezone*">
                  <SearchableDropdown
                    id="field-timezone"
                    name="timezone"
                    placeholder={selectedCountry ? "Select Timezone" : "Select country first"}
                    options={timezoneOptions}
                    value={selectedTimezone}
                    onChange={setSelectedTimezone}
                    required
                    disabled={!selectedCountry}
                  />
                </Field>

                {/* ── Kid's Name ── */}
                <Field emoji="👤" label="Kid's Full Name*">
                  <input
                    name="kidName"
                    required
                    type="text"
                    placeholder="Enter kid's full name"
                    className="w-full bg-background border border-border rounded-full px-4 sm:px-6 py-3 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                  />
                </Field>

                {/* ── Age ── */}
                <Field emoji="👶" label="Age*">
                  <input
                    name="age"
                    required
                    type="text"
                    placeholder="Enter kid's age"
                    className="w-full bg-background border border-border rounded-full px-4 sm:px-6 py-3 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                  />
                </Field>

                {/* ── Parent Name ── */}
                <Field emoji="👨‍👩‍👧" label="Parent's Full Name*">
                  <input
                    name="parentName"
                    required
                    type="text"
                    placeholder="Enter parent's full name"
                    className="w-full bg-background border border-border rounded-full px-4 sm:px-6 py-3 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                  />
                </Field>

                {/* ── Student Level ── */}
                <Field emoji="🎯" label="Student's Level*">
                  <SearchableDropdown
                    id="field-level"
                    name="level"
                    placeholder="Select Level"
                    options={LEVELS}
                    value={selectedLevel}
                    onChange={setSelectedLevel}
                    required
                  />
                </Field>

                {/* ── WhatsApp ── */}
                <Field emoji="📞" label="WhatsApp Number*">
                  <div className="flex gap-2 items-stretch">
                    <PhoneCodeDropdown
                      value={selectedPhoneCode}
                      onChange={setSelectedPhoneCode}
                    />
                    <input type="hidden" name="phoneCode" value={selectedPhoneCode} />
                    <input
                      name="whatsapp"
                      required
                      type="tel"
                      placeholder="Enter Number"
                      className="flex-1 bg-background border border-border rounded-full px-4 sm:px-6 py-3 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                    />
                  </div>
                </Field>

                {/* ── Email ── */}
                <Field emoji="✉️" label="Email*">
                  <input
                    name="email"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full bg-background border border-border rounded-full px-4 sm:px-6 py-3 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                  />
                </Field>

                {/* ── Language ── */}
                <Field emoji="🔤" label="Language Preference*">
                  {/* Hidden input carries the final value */}
                  <input
                    type="hidden"
                    name="language"
                    value={selectedLanguage === "Others" ? otherLanguage : selectedLanguage}
                    required
                  />

                  {/* Pill selector */}
                  <div className="flex gap-2">
                    {(["English", "Others"] as const).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => {
                          setSelectedLanguage(lang);
                          if (lang === "English") setOtherLanguage("");
                        }}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-3.5 rounded-full text-sm font-semibold border transition-all ${
                          selectedLanguage === lang
                            ? "bg-foreground text-background border-foreground shadow-sm"
                            : "bg-background border-border text-muted-foreground hover:border-foreground/30"
                        }`}
                      >
                        <span>{lang === "English" ? "🇬🇧" : "🌐"}</span>
                        {lang}
                      </button>
                    ))}
                  </div>

                  {/* Free-text input shown only when Others is selected */}
                  {selectedLanguage === "Others" && (
                    <input
                      type="text"
                      value={otherLanguage}
                      onChange={(e) => setOtherLanguage(e.target.value)}
                      placeholder="Please specify your language"
                      required
                      className="w-full mt-2 bg-background border border-border rounded-full px-4 sm:px-6 py-3 sm:py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
                    />
                  )}
                </Field>

                {/* ── Submit ── */}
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