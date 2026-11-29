import { useState, useEffect } from "react";
import { useLanguage } from "../context/LanguageContext";
import {
  MedicalCrossIcon,
  PhoneCallIcon,
  ClockIcon,
  MenuIcon,
  CloseIcon,
  ArrowRightIcon
} from "./Icons";

export default function Navbar() {
  const { lang, setLang, copy } = useLanguage();
  const isHi = lang === "hi";
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navItems = [
    { href: "#ask", label: copy.n1 || "Ask AI" },
    { href: "#madad", label: copy.nMadad || "Emergency SMS" },
    { href: "#guides", label: copy.n2 || "Emergency Guides" },
    { href: "#vitals", label: copy.nVitals || "BP & Sugar" },
    { href: "#how", label: copy.n3 || "How It Works" },
    { href: "#helplines", label: copy.n5 || "Helplines" }
  ];

  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
      {/* Top Utility Bar (Desktop & Tablet) */}
      <div className="top-util-bar">
        <div className="wrap top-util-inner">
          <div className="top-util-left">
            <span className="pill-status">
              <span className="status-dot" aria-hidden="true"></span>
              <span>{copy.ready || "OFFLINE READY"}</span>
            </span>
          </div>
          <div className="top-util-right">
            <a href="tel:112" className="util-item">
              <span className="util-ic" aria-hidden="true">
                <PhoneCallIcon size={14} />
              </span>
              <span>
                <small>{isHi ? "आपात हेल्पलाइन" : "Emergency 24/7"}</small>
                <strong>112 &bull; 108</strong>
              </span>
            </a>
            <div className="util-item">
              <span className="util-ic" aria-hidden="true">
                <ClockIcon size={14} />
              </span>
              <span>
                <small>{isHi ? "ऑन-डिवाइस सहायता" : "On-Device Mode"}</small>
                <strong>{isHi ? "0 KB इंटरनेट" : "Works 100% Offline"}</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="wrap nav-row">
        <a className="brand" href="#top">
          <span className="brand-mark" aria-hidden="true">
            <MedicalCrossIcon size={19} />
          </span>
          <span className="brand-text">
            Suraksha<span className="brand-dot">.</span>
          </span>
        </a>

        <nav className="navlinks" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <span className="mobile-status-pill" aria-label={copy.ready || "Offline Ready"}>
            <span className="status-dot" aria-hidden="true"></span>
            <span className="mobile-status-txt">{isHi ? "ऑफ़लाइन" : "Offline Ready"}</span>
          </span>

          <div className="lang" role="group" aria-label="Language selection">
            <button
              id="langEn"
              className={!isHi ? "on" : ""}
              type="button"
              onClick={() => setLang("en")}
              aria-pressed={!isHi}
            >
              EN
            </button>
            <button
              id="langHi"
              className={isHi ? "on" : ""}
              type="button"
              onClick={() => setLang("hi")}
              aria-pressed={isHi}
            >
              हिंदी
            </button>
          </div>

          <a href="#ask" className="nav-cta-lime">
            <span>{isHi ? "तुरंत पूछें" : "Ask First-Aid"}</span>
            <ArrowRightIcon size={14} />
          </a>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile/Tablet Slide-Down Drawer */}
      {menuOpen && (
        <div className="mobile-drawer" role="navigation" aria-label="Mobile Menu">
          <div className="wrap mobile-drawer-inner">
            <div className="mobile-drawer-links">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{item.label}</span>
                  <ArrowRightIcon size={15} />
                </a>
              ))}
            </div>
            <div className="mobile-drawer-foot">
              <a
                href="tel:112"
                className="mobile-drawer-call"
                onClick={() => setMenuOpen(false)}
              >
                <PhoneCallIcon size={16} />
                <span>{isHi ? "112 राष्ट्रीय आपात नंबर" : "Call 112 National Emergency"}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
