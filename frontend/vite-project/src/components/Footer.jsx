import { useLanguage } from "../context/LanguageContext";
import {
  MedicalCrossIcon,
  PhoneCallIcon,
  MapPinIcon,
  ShieldPulseIcon,
  ArrowUpIcon,
  InfoCircleIcon
} from "./Icons";

export default function Footer({ onOpenAboutFaq }) {
  const { lang, copy } = useLanguage();
  const isHi = lang === "hi";

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          {/* Brand Column */}
          <div className="footer-brand-col">
            <a className="brand footer-brand" href="#top">
              <span className="brand-mark" aria-hidden="true">
                <MedicalCrossIcon size={18} />
              </span>
              <span className="brand-text">
                Suraksha<span className="brand-dot">.</span>
              </span>
            </a>
            <p className="footer-tagline">
              {copy.f1 ||
                "Offline-first hybrid AI emergency first-aid manual built for India — fast, verified, and free."}
            </p>
            <button
              type="button"
              className="about-faq-btn"
              id="aboutFaqBtn"
              onClick={onOpenAboutFaq}
              aria-controls="about-faq"
            >
              <InfoCircleIcon size={16} />
              <span>{copy.aboutBtn || "About & FAQ"}</span>
            </button>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4>{isHi ? "त्वरित लिंक" : "Quick Links"}</h4>
            <ul>
              <li><a href="#ask">{copy.n1 || "Ask Suraksha AI"}</a></li>
              <li><a href="#guides">{copy.n2 || "Emergency Guides"}</a></li>
              <li><a href="#how">{copy.n3 || "How It Works"}</a></li>
              <li><a href="#faq">{isHi ? "आम सवाल" : "FAQ & Guidance"}</a></li>
            </ul>
          </div>

          {/* Emergency Tools */}
          <div className="footer-col">
            <h4>{isHi ? "आपात टूल्स" : "Care Tools"}</h4>
            <ul>
              <li><a href="#madad">{copy.nMadad || "Emergency SOS SMS"}</a></li>
              <li><a href="#vitals">{copy.nVitals || "BP & Sugar Log"}</a></li>
              <li><a href="#helplines">{copy.ashaHeading || "Local Doctor Call"}</a></li>
              <li><a href="#esanjeevani">{isHi ? "मुफ़्त डॉक्टर OPD" : "eSanjeevani OPD"}</a></li>
            </ul>
          </div>

          {/* Contact / Helpline Info */}
          <div className="footer-col">
            <h4>{isHi ? "आपात संपर्क" : "Helplines"}</h4>
            <ul className="footer-contact-list">
              <li>
                <PhoneCallIcon size={15} />
                <a href="tel:112">112 &mdash; {isHi ? "राष्ट्रीय आपात" : "National Emergency"}</a>
              </li>
              <li>
                <ShieldPulseIcon size={15} />
                <a href="tel:108">108 &mdash; {isHi ? "मुफ़्त एम्बुलेंस" : "Ambulance Service"}</a>
              </li>
              <li>
                <MapPinIcon size={15} />
                <span>{isHi ? "संपूर्ण भारत (ऑफ़लाइन)" : "All India • Works Offline"}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-disclaimer">
            {copy.f2 ||
              "Disclaimer: General first-aid guidance only; not a substitute for professional medical care. In any serious emergency, call 112 immediately."}
          </p>
          <button
            type="button"
            className="back-to-top-btn"
            onClick={scrollToTop}
            aria-label={isHi ? "ऊपर जाएँ" : "Back to top"}
          >
            <ArrowUpIcon size={18} />
          </button>
        </div>
      </div>
    </footer>
  );
}
