import { sendEmergencyAlert } from "../services/apiService";
import { useLanguage } from "../context/LanguageContext";
import { PhoneCallIcon } from "./Icons";

export default function EmergencyButton({
  number = "112",
  label,
  className = "",
  variant = "floating", // 'floating' | 'btn' | 'solid'
  guideId = null
}) {
  const { lang, copy } = useLanguage();
  const isHi = lang === "hi";

  const handleClick = () => {
    sendEmergencyAlert({
      helpline: number,
      guideId: guideId,
      timestamp: new Date().toISOString()
    });
  };

  const displayLabel =
    label ||
    (number === "112" && copy.call
      ? copy.call
      : isHi
      ? `${number} बुलाएँ`
      : `Call ${number}`);

  if (variant === "floating") {
    return (
      <a
        className="call112"
        href={`tel:${number}`}
        onClick={handleClick}
        aria-label={`Call emergency helpline ${number}`}
      >
        <PhoneCallIcon size={20} />
        <span>{number === "112" && copy.call ? copy.call : displayLabel}</span>
      </a>
    );
  }

  return (
    <a
      className={`btn red ${className}`}
      href={`tel:${number}`}
      onClick={handleClick}
      aria-label={`Call emergency helpline ${number}`}
    >
      <PhoneCallIcon size={16} />
      <span>{displayLabel}</span>
    </a>
  );
}
