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
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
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
            <span
              className={`pill-status ${isOnline ? "is-online" : "is-offline"}`}
              title={
                isOnline
                  ? (copy.utilStatusOnlineTip || "Online Ready • Hybrid AI + Offline Protocols active")
                  : (copy.utilStatusOfflineTip || "Offline Ready • On-Device Gemini Nano + 15 Offline Protocols active")
              }
              role="status"
              aria-live="polite"
            >
              <span className="status-dot" aria-hidden="true"></span>
              <span>
                {isOnline
                  ? (copy.onlineReady || "ONLINE READY")
                  : (copy.offlineReady || "OFFLINE READY")}
              </span>
            </span>
          </div>
          <div className="top-util-right">
            <a
              href="tel:112"
              className="util-item"
              title={isHi ? "112 राष्ट्रीय आपातकालीन नंबर पर कॉल करें" : "Call 112 National Emergency Helpline"}
            >
              <span className="util-ic" aria-hidden="true">
                <PhoneCallIcon size={14} />
              </span>
              <span>
                <small>{copy.utilEmergEyebrow || (isHi ? "24×7 आपात मदद" : "24×7 Emergency")}</small>
                <strong>{copy.utilEmergValue || (isHi ? "112 या 108 कॉल करें" : "Tap 112 or 108")}</strong>
              </span>
            </a>
            <div
              className="util-item"
              title={
                isHi
                  ? "ऑन-डिवाइस जेमिनी नैनो और ऑफ़लाइन ट्रायज द्वारा तुरंत आपात सहायता"
                  : "Zero-wait instant emergency steps powered by on-device Gemini Nano & offline triage"
              }
            >
              <span className="util-ic" aria-hidden="true">
                <ClockIcon size={14} />
              </span>
              <span>
                <small>{copy.utilEngineEyebrow || (isHi ? "तुरंत फ़र्स्ट-एड" : "Instant First Aid")}</small>
                <strong>{copy.utilEngineValue || (isHi ? "बिना इंटरनेट भी" : "Even Offline")}</strong>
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
            Aarogya360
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
          <span
            className={`mobile-status-pill ${isOnline ? "is-online" : "is-offline"}`}
            title={
              isOnline
                ? (copy.utilStatusOnlineTip || "Online Ready • Hybrid AI + Offline Protocols active")
                : (copy.utilStatusOfflineTip || "Offline Ready • On-Device Gemini Nano + 15 Offline Protocols active")
            }
            aria-label={
              isOnline
                ? (copy.onlineReady || "ONLINE READY")
                : (copy.offlineReady || "OFFLINE READY")
            }
            role="status"
          >
            <span className="status-dot" aria-hidden="true"></span>
            <span className="mobile-status-txt">
              {isOnline
                ? (isHi ? "ऑनलाइन तैयार" : "Online Ready")
                : (isHi ? "ऑफ़लाइन तैयार" : "Offline Ready")}
            </span>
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
            <div className={`mobile-drawer-status ${isOnline ? "is-online" : "is-offline"}`}>
              <span className="status-dot" aria-hidden="true"></span>
              <span>
                {isOnline
                  ? (copy.onlineReady || "Online Ready • Hybrid AI")
                  : (copy.offlineReady || "Offline Ready • 15 Protocols Active")}
              </span>
            </div>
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
