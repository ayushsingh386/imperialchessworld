import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import logo from "@/assets/logo.png";

const courseLinks = [
  { to: "/courses/beginner", label: "Beginner Level", meta: "Ages 4–7 · Just starting out" },
  { to: "/courses/advanced-beginner", label: "Advanced Beginner", meta: "Ages 6–9 · Knows the basics" },
  { to: "/courses/intermediate", label: "Intermediate Level", meta: "Ages 8–12 · Ready for tactics" },
  { to: "/courses/semi-advanced", label: "Semi-Advanced Level", meta: "Ages 9–13 · Refining strategy" },
  { to: "/courses/advanced", label: "Advanced Level", meta: "Ages 10+ · Competitive play" },
  { to: "/courses/expert", label: "Expert Level", meta: "Get FIDE Title" },
  { to: "/courses/master", label: "Master Level", meta: "The Way to Grandmaster" },
];

const pages = [
  { to: "/about", label: "About Us" },
  { to: "/courses", label: "Courses" },
  { to: "/tournaments", label: "Tournaments" },
  // { to: "/club", label: "ICW Club" },
  { to: "/gallery", label: "Gallery" },
  { to: "/contact", label: "Contact Us" },
];

export const Nav = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [coursesOpen, setCoursesOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (location.pathname === "/") {
      window.scrollTo(0, 0);
      window.location.reload();
    } else {
      window.location.href = "/";
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${scrolled ? "pt-1" : "pt-1 sm:pt-2"
        }`}
    >
      <nav className="mx-auto max-w-7xl px-3 sm:px-5 md:px-6 lg:px-8 flex items-center justify-between gap-1.5 md:gap-2 lg:gap-2.5 text-[13px]">
        <Link to="/" onClick={handleLogoClick} className="flex items-center group transition-all duration-300 shrink-0">
          <div className="flex items-center justify-center transition-all duration-300 bg-white border-[3px] border-white rounded-xl sm:rounded-2xl shadow-md px-3 py-1.5 sm:px-4 sm:py-2 group-hover:shadow-lg group-hover:scale-[1.02]">
            <img src={logo} alt="Imperial Chess World" className="h-8 sm:h-10 md:h-10 lg:h-12 w-auto object-contain mix-blend-multiply" />
          </div>
        </Link>

        {/* Desktop Menu */}
        <ul className="hidden md:flex items-center gap-0 lg:gap-1 bg-white/90 backdrop-blur-md border border-border/60 rounded-2xl px-1 py-1 lg:px-2 lg:py-1.5 shadow-sm">
          {pages.map((l) => (
            <li
              key={l.to}
              className="relative"
              onMouseEnter={l.to === "/courses" ? () => setCoursesOpen(true) : undefined}
              onMouseLeave={l.to === "/courses" ? () => setCoursesOpen(false) : undefined}
            >
              <NavLink
                to={l.to}
                className={({ isActive }) =>
                  `px-2 py-1.5 lg:px-4 lg:py-2 rounded-xl lg:rounded-2xl transition-all duration-300 font-semibold lg:font-bold uppercase tracking-[0.12em] lg:tracking-widest text-[12px] lg:text-[12px] whitespace-nowrap ${isActive ? "bg-black text-white" : "text-black hover:text-muted-foreground hover:bg-surface"
                   }`
                }
              >
                {l.label}
              </NavLink>
              {l.to === "/courses" && coursesOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-80 z-50 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="rounded-2xl bg-white border border-border/80 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.2)] p-2 backdrop-blur-xl">
                    {courseLinks.map((c) => (
                      <Link
                        key={c.to}
                        to={c.to}
                        className="block px-5 py-4 rounded-2xl hover:bg-surface transition-all duration-200"
                      >
                        <div className="font-bold text-black text-sm">{c.label}</div>
                        <div className="text-[10px] text-muted-foreground mt-1 uppercase tracking-widest font-black">{c.meta}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-1.5 lg:gap-3">
          <a
            href="https://imperialchessworld.chessplay.io/login"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white/90 backdrop-blur-md border border-border/60 rounded-2xl lg:rounded-3xl px-3 py-2 lg:px-5 lg:py-3 text-black font-semibold lg:font-bold uppercase tracking-[0.12em] lg:tracking-widest text-[12px] hover:bg-black hover:text-white transition-all duration-300 shadow-sm whitespace-nowrap"
          >
            Classroom
          </a>
          <Link
            to="/free-trial"
            className="bg-cta-gradient text-white px-3 py-2 lg:px-6 lg:py-3 rounded-2xl lg:rounded-3xl font-semibold lg:font-bold uppercase tracking-[0.12em] lg:tracking-widest text-[12px] shadow-[0_10px_30px_rgba(0,0,0,0.15)] shadow-brand-coral/20 hover:bg-brand-blue hover:shadow-brand-blue/20 hover:-translate-y-0.5 transition-all duration-300 inline-flex items-center gap-1 lg:gap-1.5 whitespace-nowrap"
          >
            Free trial <span aria-hidden className="text-[12px] lg:text-xs">↗</span>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          aria-label="Toggle menu"
          aria-expanded={open}
          className="md:hidden bg-white/90 backdrop-blur-md border border-border/60 rounded-2xl p-2.5 sm:p-3 text-black transition-transform active:scale-95 shadow-sm"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M3 12h18M3 6h18M3 18h18" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile Menu Dropdown */}
      {open && (
        <div className="md:hidden fixed inset-x-4 top-[72px] sm:top-[88px] z-[60] animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="bg-white/70 backdrop-blur-2xl border border-border/40 rounded-3xl shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] overflow-hidden">
            <div className="p-6 max-h-[80vh] overflow-y-auto custom-scrollbar" data-lenis-prevent>
              <nav className="flex-1">
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground mb-6">Navigation</p>
                <div className="flex flex-col gap-2">
                  {pages.map((l) => {
                    if (l.to === "/courses") {
                      return (
                        <div key={l.to} className="flex flex-col gap-2">
                          <button 
                            onClick={() => setCoursesOpen(!coursesOpen)}
                            className="flex items-center justify-between w-full px-5 py-4 rounded-2xl bg-white border border-border/40 text-[11px] font-bold text-black uppercase tracking-widest active:bg-black active:text-white transition-all shadow-sm"
                          >
                            {l.label}
                            <svg 
                              width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" 
                              className={`transition-transform duration-300 ${coursesOpen ? 'rotate-180' : ''}`}
                            >
                              <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </button>
                          {coursesOpen && (
                            <div className="pl-4 border-l-2 border-border/20 animate-in fade-in slide-in-from-top-2 duration-300 flex flex-col gap-2 py-2">
                              {courseLinks.map((c) => (
                                <Link
                                  key={c.to}
                                  to={c.to}
                                  onClick={() => { setOpen(false); setCoursesOpen(false); }}
                                  className="flex items-center justify-between p-4 rounded-xl bg-white border border-border/10 active:translate-y-0.5 transition-all shadow-sm"
                                >
                                  <div>
                                    <div className="text-[11px] font-bold text-black">{c.label}</div>
                                    <div className="text-[9px] text-muted-foreground uppercase tracking-widest mt-0.5 font-medium">{c.meta.split('·')[0]}</div>
                                  </div>
                                  <span className="text-sm sm:text-lg">♘</span>
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    }
                    return (
                      <Link 
                        key={l.to}
                        to={l.to} 
                        onClick={() => setOpen(false)} 
                        className="flex items-center justify-between w-full px-5 py-4 rounded-2xl bg-white border border-border/40 text-[11px] font-bold text-black uppercase tracking-widest active:bg-black active:text-white transition-all shadow-sm"
                      >
                        {l.label}
                      </Link>
                    );
                  })}
                </div>
              </nav>

              <div className="mt-8 pt-6 border-t border-border/20 flex flex-col gap-3">
                <a
                  href="https://imperialchessworld.chessplay.io/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="w-full py-4 text-center rounded-2xl border-2 border-black text-black font-bold uppercase tracking-widest text-[10px] bg-white/20"
                >
                  Classroom Login
                </a>
                <Link
                  to="/free-trial"
                  onClick={() => setOpen(false)}
                  className="w-full py-5 text-center rounded-2xl bg-black text-white font-bold uppercase tracking-widest text-[10px] shadow-xl shadow-black/10"
                >
                  Book Free Trial ↗
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};