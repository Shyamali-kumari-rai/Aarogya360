export const SMS_TEMPLATE_STORAGE_KEY = "aarogya360_emergency_sms_template_v1";

export const DEFAULT_PREVIEW_COORDS = { lat: 22.3149, lng: 87.3105 };

export const EMERGENCY_SMS_TEMPLATES = [
  {
    id: "general",
    labelEn: "General Emergency",
    labelHi: "सामान्य आपातकाल",
    hintEn: "Immediate urgent help needed",
    hintHi: "तुरंत मदद की ज़रूरत है",
    header: "EMERGENCY ALERT",
    body: "Main yahan hoon, please help!"
  },
  {
    id: "medical",
    labelEn: "Medical Emergency",
    labelHi: "मेडिकल इमरजेंसी",
    hintEn: "Sudden illness, pain or fainting",
    hintHi: "अचानक तबीयत खराब या बेहोशी",
    header: "MEDICAL EMERGENCY",
    body: "Mujhe tabiyat bahut kharab lag rahi hai, please turant madad karo!"
  },
  {
    id: "accident",
    labelEn: "Accident / Injury",
    labelHi: "दुर्घटना / चोट",
    hintEn: "Road accident, fall or bleeding",
    hintHi: "सड़क हादसा, गिरना या चोट",
    header: "ACCIDENT ALERT",
    body: "Mera accident ho gaya hai, main injured hoon. Please help!"
  },
  {
    id: "unsafe",
    labelEn: "I Feel Unsafe",
    labelHi: "असुरक्षित महसूस हो रहा है",
    hintEn: "Call me and come here quickly",
    hintHi: "तुरंत कॉल करें और यहाँ आएँ",
    header: "I FEEL UNSAFE",
    body: "Main safe mehsoos nahi kar raha/rahi. Please call me and come here."
  }
];

/**
 * Formats the selected emergency alert template into the multi-line SMS / WhatsApp payload.
 */
export function formatEmergencyAlertMessage({
  templateId,
  lat = null,
  lng = null,
  landmark = "",
  presetType = ""
}) {
  const tpl =
    EMERGENCY_SMS_TEMPLATES.find((t) => t.id === templateId) ||
    EMERGENCY_SMS_TEMPLATES[0];

  const lines = [tpl.header, tpl.body];

  const isHome = presetType === "home";
  const isOffice = presetType === "office";

  if (isHome) {
    if (landmark && landmark.trim()) {
      lines.push(`Location: Home — ${landmark.trim()}`);
    } else {
      lines.push("Location: Home");
    }
    if (lat !== null && lng !== null && lat !== undefined && lng !== undefined) {
      const latStr = typeof lat === "number" ? lat.toFixed(6) : String(lat);
      const lngStr = typeof lng === "number" ? lng.toFixed(6) : String(lng);
      lines.push(`Home Map: https://maps.google.com/?q=${latStr},${lngStr}`);
    } else {
      lines.push(
        "Home Map: GPS unavailable — please call me right now to check where I am."
      );
    }
  } else if (isOffice) {
    if (landmark && landmark.trim()) {
      lines.push(`Location: Office — ${landmark.trim()}`);
    } else {
      lines.push("Location: Office");
    }
    if (lat !== null && lng !== null && lat !== undefined && lng !== undefined) {
      const latStr = typeof lat === "number" ? lat.toFixed(6) : String(lat);
      const lngStr = typeof lng === "number" ? lng.toFixed(6) : String(lng);
      lines.push(`Office Map: https://maps.google.com/?q=${latStr},${lngStr}`);
    } else {
      lines.push(
        "Office Map: GPS unavailable — please call me right now to check where I am."
      );
    }
  } else {
    // Normal / Deselected live location mode (pahle jaisa)
    if (lat !== null && lng !== null && lat !== undefined && lng !== undefined) {
      const latStr = typeof lat === "number" ? lat.toFixed(6) : String(lat);
      const lngStr = typeof lng === "number" ? lng.toFixed(6) : String(lng);
      lines.push(`Live Location: https://maps.google.com/?q=${latStr},${lngStr}`);
    } else {
      lines.push(
        "Live Location: GPS unavailable — please call me right now to check where I am."
      );
    }

    if (landmark && landmark.trim()) {
      lines.push(`Landmark: ${landmark.trim()}`);
    }
  }

  lines.push("— Aarogya360");
  return lines.join("\n");
}

/**
 * Loads the persisted emergency message template id, defaulting safely to "general".
 */
export function loadSavedSmsTemplate() {
  try {
    const saved = localStorage.getItem(SMS_TEMPLATE_STORAGE_KEY);
    if (saved && EMERGENCY_SMS_TEMPLATES.some((t) => t.id === saved)) {
      return saved;
    }
  } catch {
    /* ignore storage restrictions */
  }
  return "general";
}

/**
 * Persists the user's selected emergency message template id in localStorage.
 */
export function saveSmsTemplate(id) {
  try {
    localStorage.setItem(SMS_TEMPLATE_STORAGE_KEY, id);
  } catch {
    /* ignore storage restrictions */
  }
}
