import logo from "@/assets/logo.png";
import { Link } from "react-router-dom";

const footerCols = [
  { 
    title: "Programs", 
    links: [
      { label: "Beginner Level", to: "/courses/beginner" },
      { label: "Advanced Beginner", to: "/courses/advanced-beginner" },
      { label: "Intermediate Level", to: "/courses/intermediate" },
      { label: "Semi-Advanced Level", to: "/courses/semi-advanced" },
      { label: "Advanced Level", to: "/courses/advanced" },
      { label: "Expert Level", to: "/courses/expert" },
      { label: "Master Level", to: "/courses/master" },
    ] 
  },
  { 
    title: "Quick Links", 
    links: [
      { label: "About Us", to: "/about" },
      // { label: "ICW Chess Club", to: "/club" },
      { label: "Our Gallery", to: "/gallery" },
      { label: "Success Stories", to: "/achievements" },
      { label: "Contact Support", to: "/contact" },
    ] 
  },
  { 
    title: "Classroom", 
    links: [
      { label: "Student Login", to: "https://imperialchessworld.chessplay.io/login", external: true },
      { label: "Book Free Trial", to: "/free-trial" },
      { label: "Schedule Class", to: "/free-trial" },
    ] 
  },
  { 
    title: "Contact", 
    links: [
      { label: "+91 95611 19663", to: "tel:+919561119663", external: true },
      { label: "WhatsApp Chat", to: "https://wa.me/919561119663", external: true },
      { label: "imperialchessworld@gmail.com", to: "mailto:imperialchessworld@gmail.com", external: true },
    ] 
  },
];

import { Instagram, Facebook, Linkedin, Youtube } from "lucide-react";

const socialLinks = [
  { icon: Instagram, href: "https://www.instagram.com/imperial_chess_world/", label: "Instagram" },
  { icon: Facebook, href: "https://www.facebook.com/imperialchessworld", label: "Facebook" },
  { icon: Linkedin, href: "https://www.linkedin.com/company/imperialchessworld/", label: "Linkedin" },
  { icon: Youtube, href: "https://www.youtube.com/channel/UCKCFhqXPsHpQXWCOvQLG7Fg", label: "Youtube" },
];

export const Footer = () => (
  <footer className="bg-white border-t border-border">
    <div className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-col md:flex-row justify-between gap-16 mb-20">
        <div className="max-w-xs">
          <Link 
            to="/"
            onClick={(e) => {
              e.preventDefault();
              if (window.location.pathname === "/") {
                window.scrollTo(0, 0);
                window.location.reload();
              } else {
                window.location.href = "/";
              }
            }}
          >
            <img src={logo} alt="Imperial Chess World" className="h-20 w-auto object-contain mb-8" />
          </Link>
          <p className="text-sm text-muted-foreground leading-relaxed font-medium">
            World-class chess coaching, programs, tournaments and mentorship from grandmasters. Empowering the next generation of strategic thinkers.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12 flex-1">
          {footerCols.map((c) => (
            <div key={c.title}>
              <p className="text-[11px] font-bold text-black uppercase tracking-widest">{c.title}</p>
              <ul className="mt-6 space-y-3">
                {c.links.map((l) => (
                  <li key={l.label}>
                    {l.external ? (
                      <a 
                        href={l.to} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm text-muted-foreground hover:text-black transition-all duration-300 font-medium break-words"
                      >
                        {l.label}
                      </a>
                    ) : (
                      <Link 
                        to={l.to} 
                        className="text-sm text-muted-foreground hover:text-black transition-all duration-300 font-medium break-words"
                      >
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
              {c.title === "Contact" && (
                <div className="mt-8 flex gap-4">
                  {socialLinks.map((s) => (
                    <a 
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:bg-black hover:text-white hover:border-black hover:scale-110 transition-all duration-300"
                      aria-label={s.label}
                    >
                      <s.icon size={18} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="pt-12 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-[11px] text-muted-foreground font-bold uppercase tracking-widest">
        <p>© {new Date().getFullYear()} Imperial Chess World. All rights reserved.</p>
        <div className="flex gap-8">
          <Link to="/privacy" className="hover:text-black transition-colors">Privacy</Link>
          <Link to="/terms" className="hover:text-black transition-colors">Terms</Link>
          <Link to="/cookies" className="hover:text-black transition-colors">Cookies</Link>
        </div>
      </div>
    </div>
  </footer>
);