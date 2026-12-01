import { useState, useEffect, useRef } from "react";
import { NavLink, Link } from "react-router-dom";
import { useStudio } from "../context/StudioContext";
import { useAuth } from "../context/AuthContext";
import { mediaUrl } from "../utils/media";

// Secret admin entry: tap the logo 5 times within this many milliseconds
const SECRET_TAPS = 5;
const SECRET_WINDOW_MS = 3000;

const links = [
  { to: "/", label: "Home" },
  { to: "/photos", label: "Photos" },
  { to: "/videos", label: "Videos & Reels" },
  { to: "/frames", label: "Photo Frames" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { studio } = useStudio();
  const { isAdmin, logout, openLogin } = useAuth();
  const tapTimes = useRef([]);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogoClick = (e) => {
    setOpen(false);
    const now = Date.now();
    tapTimes.current = [...tapTimes.current.filter((t) => now - t < SECRET_WINDOW_MS), now];

    if (tapTimes.current.length >= SECRET_TAPS) {
      tapTimes.current = [];
      e.preventDefault();
      if (!isAdmin) openLogin();
    }
  };

  const linkClass = ({ isActive }) =>
    `relative text-sm tracking-wide transition-colors duration-200 py-1 ${
      isActive ? "text-gold" : "text-ivory/80 hover:text-gold"
    }`;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        (scrolled || open) ? "bg-charcoal/95 backdrop-blur border-b border-white/5 shadow-lg shadow-black/30" : "bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-20 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-3 select-none min-w-0" onClick={handleLogoClick}>
          {studio?.logoUrl ? (
            <img src={mediaUrl(studio.logoUrl)} alt={studio.studioName} draggable={false} className="h-11 w-11 object-contain rounded-full border border-gold/40" />
          ) : (
            <div className="h-11 w-11 rounded-full border border-gold/40 flex items-center justify-center">
              <span className="font-display text-gold text-lg">MP</span>
            </div>
          )}
          <span className="font-display text-base sm:text-xl md:text-2xl text-ivory tracking-wide leading-tight">
            {studio?.studioName || "Maharana Pratap Studio"}
          </span>
        </NavLink>

        <div className="hidden lg:flex items-center gap-9">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} end={l.to === "/"}>
              {l.label}
            </NavLink>
          ))}
          {isAdmin && (
            <div className="flex items-center gap-3 pl-4 border-l border-white/10">
              <Link to="/admin" className="btn-primary !py-2 !px-4 text-sm">Admin Panel</Link>
              <button onClick={logout} className="text-xs text-ivory/50 hover:text-gold">Logout</button>
            </div>
          )}
        </div>

        <button
          className="lg:hidden flex flex-col gap-1.5 w-8"
          aria-label="Toggle menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className={`h-[2px] bg-gold transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
          <span className={`h-[2px] bg-gold transition-opacity ${open ? "opacity-0" : ""}`} />
          <span className={`h-[2px] bg-gold transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
        </button>
      </nav>

      {open && (
        <div className="lg:hidden bg-charcoal-light border-t border-white/5 px-6 py-6 flex flex-col gap-5">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} end={l.to === "/"} onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
          {isAdmin && (
            <div className="flex items-center gap-4 pt-4 border-t border-white/10">
              <Link to="/admin" onClick={() => setOpen(false)} className="btn-primary !py-2 !px-4 text-sm">Admin Panel</Link>
              <button onClick={() => { logout(); setOpen(false); }} className="text-sm text-ivory/50 hover:text-gold">Logout</button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
