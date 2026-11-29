import { useLanguage } from "../context/LanguageContext";
import { MedicalCrossIcon, ArrowRightIcon } from "./Icons";

export default function FirstAidCard({ guide, onSelect }) {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const guideTitle = isHi ? guide.hi : guide.en;
  const guideDesc = isHi ? guide.hiD : guide.enD;
  const isHigh = guide.sev === "high";

  return (
    <button
      type="button"
      className="gcard"
      onClick={() => onSelect(guide.id)}
      aria-label={`${guideTitle} first-aid guide`}
    >
      <div className="gcard-top">
        <span className={`gicon ${isHigh ? "high" : ""}`} aria-hidden="true">
          <MedicalCrossIcon size={20} />
        </span>
        <span className={`gcard-sev ${isHigh ? "high" : "med"}`}>
          {isHigh ? (isHi ? "गंभीर" : "Critical") : isHi ? "मध्यम" : "Moderate"}
        </span>
      </div>
      <h3>{guideTitle}</h3>
      <p>{guideDesc}</p>
      <div className="meta">
        <span>{isHi ? "स्टेप्स और दवाई देखें" : "View steps & care"}</span>
        <ArrowRightIcon size={15} />
      </div>
    </button>
  );
}
