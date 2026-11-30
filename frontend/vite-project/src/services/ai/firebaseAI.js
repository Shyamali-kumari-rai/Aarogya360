import {
  getAI,
  GoogleAIBackend,
  getGenerativeModel,
  InferenceMode,
  InferenceSource
} from "firebase/ai";
import { app } from "./firebaseConfig.js";
import { SURAKSHA_SYSTEM_PROMPT } from "./prompts.js";

/**
 * Official Firebase AI Hybrid Logic:
 * - Online / Cloud: gemini-2.5-flash via GoogleAIBackend (thinkingBudget: 0 for fast response)
 * - Offline / Cloud Fallback: Chrome On-Device Gemini Nano via InferenceMode.PREFER_IN_CLOUD
 * - Backup: Direct Gemini 2.5 Flash REST API if VITE_GEMINI_API_KEY is configured in .env
 */
export async function askFirebaseAI(query, options = {}) {
  const mode = options.mode || InferenceMode.PREFER_IN_CLOUD;
  const isOffline = typeof navigator !== "undefined" && navigator.onLine === false;

  if (isOffline && mode === InferenceMode.ONLY_IN_CLOUD) {
    throw new Error("Network offline: Cloud AI cannot be reached");
  }

  try {
    const ai = getAI(app, { backend: new GoogleAIBackend() });
    const effectiveMode = isOffline ? InferenceMode.ONLY_ON_DEVICE : mode;

    const model = getGenerativeModel(ai, {
      mode: effectiveMode,
      inCloudParams: {
        model: "gemini-2.5-flash",
        systemInstruction: SURAKSHA_SYSTEM_PROMPT,
        generationConfig: {
          thinkingConfig: { thinkingBudget: 0 },
          maxOutputTokens: 750,
          temperature: 0.3
        }
      },
      onDeviceParams: {
        createOptions: {
          initialPrompts: [{ role: "system", content: SURAKSHA_SYSTEM_PROMPT }]
        }
      }
    });

    const result = await model.generateContent(query);
    const text = result?.response?.text?.()?.trim();
    if (!text) {
      throw new Error("Firebase AI returned an empty response");
    }

    const usedOnDevice = result?.response?.inferenceSource === InferenceSource.ON_DEVICE;
    if (usedOnDevice) {
      return {
        source: "ON-DEVICE",
        model: "gemini-nano",
        badgeClass: "badge-ondevice",
        badgeText: "ON-DEVICE • GEMINI NANO",
        text
      };
    }

    return {
      source: "CLOUD",
      model: "gemini-2.5-flash",
      badgeClass: "badge-cloud",
      badgeText: "CLOUD • GEMINI 2.5",
      text
    };
  } catch (err) {
    const directApiKey = typeof import.meta !== "undefined" ? import.meta.env?.VITE_GEMINI_API_KEY : null;
    if (!isOffline && directApiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(directApiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: SURAKSHA_SYSTEM_PROMPT }] },
              contents: [{ role: "user", parts: [{ text: query }] }],
              generationConfig: {
                thinkingConfig: { thinkingBudget: 0 },
                maxOutputTokens: 750,
                temperature: 0.3
              }
            })
          }
        );
        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (text) {
            return {
              source: "CLOUD",
              model: "gemini-2.5-flash",
              badgeClass: "badge-cloud",
              badgeText: "CLOUD • GEMINI 2.5",
              text
            };
          }
        }
      } catch (restErr) {
        console.warn("Direct Gemini API fallback error:", restErr);
      }
    }

    console.warn("Firebase Hybrid AI error:", err?.code || "", err?.message || err);
    throw err;
  }
}
