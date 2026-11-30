import { getAI, GoogleAIBackend, getGenerativeModel } from "firebase/ai";
import { app } from "./firebaseConfig.js";
import { SURAKSHA_SYSTEM_PROMPT } from "./prompts.js";

/**
 * Tier 2: Cloud AI via firebase/ai, GoogleAIBackend, and gemini-2.5-flash
 * Falls back to direct Gemini REST API if VITE_GEMINI_API_KEY is configured and Firebase App Check rejects.
 * Runs when navigator.onLine is true.
 * Returns { source: "CLOUD", badgeClass: "badge-cloud", badgeText: "CLOUD • GEMINI", text }
 */
export async function askFirebaseAI(query) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new Error("Network offline: Cloud AI cannot be reached");
  }

  try {
    const ai = getAI(app, { backend: new GoogleAIBackend() });
    const model = getGenerativeModel(ai, {
      model: "gemini-2.5-flash",
      systemInstruction: SURAKSHA_SYSTEM_PROMPT,
      generationConfig: {
        thinkingConfig: { thinkingBudget: 0 },
        maxOutputTokens: 700,
        temperature: 0.3
      }
    });

    const result = await model.generateContent(query);
    const text = result.response.text()?.trim();
    if (!text) {
      throw new Error("Firebase Cloud AI returned an empty response");
    }

    return {
      source: "CLOUD",
      badgeClass: "badge-cloud",
      badgeText: "CLOUD • GEMINI",
      text
    };
  } catch (err) {
    const directApiKey = typeof import.meta !== "undefined" ? import.meta.env?.VITE_GEMINI_API_KEY : null;
    if (directApiKey) {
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
                maxOutputTokens: 700,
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
              badgeClass: "badge-cloud",
              badgeText: "CLOUD • GEMINI",
              text
            };
          }
        }
      } catch (restErr) {
        console.warn("Direct Gemini API fallback error:", restErr);
      }
    }

    console.warn("Firebase Cloud AI error:", err?.code || "", err?.message || err);
    throw err;
  }
}
