import { askGeminiNano } from "./geminiNano.js";
import { askFirebaseAI } from "./firebaseAI.js";
import {
  classifyQueryIntent,
  findBestMatches,
  hasDevanagari,
  hasHealthIntent,
  scoreGuide
} from "../../utils/voiceMatcher.js";
import {
  ALL_ASK_PROTOCOLS,
  formatMedicineProfileText,
  generateSymptomGuidance,
  getMedicineProfile
} from "../../utils/askProtocols.js";

function withTimeout(promise, ms, label) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} timed out`)), ms);
    })
  ]).finally(() => clearTimeout(timer));
}

/**
 * Hybrid AI Router:
 * Tier 1: Gemini Nano (On-Device via LanguageModel API)
 * Tier 2: Cloud AI (firebase/ai GoogleAIBackend gemini-2.5-flash)
 * Tier 3: Verified On-Device First-Aid Dataset + Symptom Guidance Fallback
 *
 * Always returns:
 * { source: "ON-DEVICE" | "CLOUD", badgeClass: string, badgeText: string, text: string, isNonMedical?: boolean, statusType?: string }
 */
export async function askSurakshaHybrid(query, options = {}) {
  const isHi = options.lang === "hi" || hasDevanagari(query || "");

  if (!query || !query.trim()) {
    return {
      source: "ON-DEVICE",
      badgeClass: "badge-ondevice",
      badgeText: "ON-DEVICE • AI",
      isNonMedical: true,
      statusType: "off-topic",
      text: isHi
        ? "कृपया अपनी समस्या या लक्षण लिखें (जैसे: बुखार, सिर दर्द, जलना, कट या साँप का काटना)।"
        : "Please describe what happened or the symptom you need help with (e.g., fever, burn, headache, loose motion)."
    };
  }

  const intent = classifyQueryIntent(query);

  // Instant guard for greetings & clearly non-medical / off-topic queries (no fake Paracetamol prescription)
  if (intent === "greeting" || intent === "off-topic") {
    return {
      source: "ON-DEVICE",
      badgeClass: "badge-ondevice",
      badgeText: "ON-DEVICE • AI",
      isNonMedical: true,
      statusType: intent,
      text: generateSymptomGuidance(query, isHi)
    };
  }

  // Tier 1: Try Gemini Nano (On-Device, only runs if already downloaded & ready)
  try {
    const nanoRes = await withTimeout(askGeminiNano(query), 6000, "Gemini Nano");
    if (nanoRes && nanoRes.text) {
      return nanoRes;
    }
  } catch (nanoErr) {
    console.info("Tier 1 Gemini Nano not available on this device:", nanoErr.message);
  }

  // Tier 2: Try Firebase Cloud AI (gemini-2.5-flash) when online
  const isOnline = typeof navigator === "undefined" || navigator.onLine !== false;
  if (isOnline) {
    try {
      const cloudRes = await withTimeout(askFirebaseAI(query), 8000, "Firebase Cloud AI");
      if (cloudRes && cloudRes.text) {
        return cloudRes;
      }
    } catch (cloudErr) {
      console.warn("Tier 2 Firebase Cloud AI failed or unavailable, falling back to on-device protocols:", cloudErr.message);
    }
  }

  // Tier 3: Verified Offline Rule-Based + Symptom Guidance Fallback
  const matches = findBestMatches(query, ALL_ASK_PROTOCOLS);
  const topMatch = matches.length > 0 ? matches[0] : null;
  const topScore = topMatch ? scoreGuide(topMatch, query) : 0;

  if (topMatch && topScore >= 20) {
    const top = topMatch;
    const title = isHi ? top.hi : top.en;
    const profile = getMedicineProfile(top, isHi);
    if (profile) {
      return {
        source: "ON-DEVICE",
        badgeClass: "badge-ondevice",
        badgeText: "ON-DEVICE • AI",
        text: formatMedicineProfileText(profile, title, isHi)
      };
    }

    const steps = (isHi ? (top.hiSteps || top.stepsHi) : (top.enSteps || top.steps)) || [];
    const dont = isHi ? top.hiDont : top.enDont;
    const formattedSteps = steps.map((s, idx) => `${idx + 1}. ${s}`).join("\n");
    const dontLine = dont ? `\n\n✕ ${isHi ? "क्या न करें:" : "Do NOT:"} ${dont}` : "";
    const responseText = `${title}\n\n✓ ${isHi ? "ज़रूरी क्या करें:" : "Important Do's:"}\n${formattedSteps}${dontLine}\n\nIn a serious emergency, call 112 immediately.`;

    return {
      source: "ON-DEVICE",
      badgeClass: "badge-ondevice",
      badgeText: "ON-DEVICE • AI",
      text: responseText
    };
  }

  const hasMedical = hasHealthIntent(query);
  return {
    source: "ON-DEVICE",
    badgeClass: "badge-ondevice",
    badgeText: "ON-DEVICE • AI",
    isNonMedical: !hasMedical,
    statusType: hasMedical ? "medical" : "off-topic",
    text: generateSymptomGuidance(query, isHi)
  };
}

export const askAarogya360Hybrid = askSurakshaHybrid;
export default askAarogya360Hybrid;
