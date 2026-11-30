import { SURAKSHA_SYSTEM_PROMPT } from "./prompts.js";

const NANO_IO_OPTIONS = {
  expectedInputs: [{ type: "text", languages: ["en"] }],
  expectedOutputs: [{ type: "text", languages: ["en"] }]
};

async function withShortTimeout(promise, ms = 1500) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("Nano check timed out")), ms);
    })
  ]).finally(() => clearTimeout(timer));
}

/**
 * Inspect whether Chrome Built-in Gemini Nano is available on this device.
 * Returns "available" | "downloadable" | "downloading" | "unavailable" | "unsupported"
 */
export async function getGeminiNanoAvailability() {
  if (typeof window === "undefined" && typeof self === "undefined") {
    return "unsupported";
  }

  try {
    const LM = typeof globalThis !== "undefined" && globalThis.LanguageModel ? globalThis.LanguageModel : null;
    if (LM) {
      let avail = "unavailable";
      if (typeof LM.availability === "function") {
        try {
          avail = await withShortTimeout(LM.availability(NANO_IO_OPTIONS));
        } catch {
          avail = await withShortTimeout(LM.availability());
        }
      } else if (typeof LM.capabilities === "function") {
        avail = (await withShortTimeout(LM.capabilities()))?.available || "unavailable";
      }
      if (avail === "readily") return "available";
      if (avail === "after-download") return "downloadable";
      return avail || "unavailable";
    }

    const aiObj =
      (typeof window !== "undefined" && window.ai) ||
      (typeof self !== "undefined" && self.ai) ||
      null;
    if (aiObj?.languageModel?.capabilities) {
      const caps = await withShortTimeout(aiObj.languageModel.capabilities());
      const avail = caps?.available;
      if (avail === "readily" || avail === "available") return "available";
      if (avail === "after-download" || avail === "downloadable") return "downloadable";
      return "unavailable";
    }
  } catch {
    return "unavailable";
  }
  return "unsupported";
}

/**
 * On-Device Offline AI via Chrome Built-in AI (Gemini Nano / LanguageModel API)
 * Supports both modern global `LanguageModel` and legacy `window.ai.languageModel`.
 */
export async function askGeminiNano(query, options = {}) {
  if (typeof window === "undefined" && typeof self === "undefined") {
    throw new Error("Browser environment not available for on-device AI");
  }

  let session = null;

  try {
    // 1. Modern Chrome Prompt API (global LanguageModel)
    const LM =
      typeof globalThis !== "undefined" && globalThis.LanguageModel
        ? globalThis.LanguageModel
        : null;

    if (LM) {
      let availability = "unavailable";
      if (typeof LM.availability === "function") {
        try {
          availability = await LM.availability(NANO_IO_OPTIONS);
        } catch {
          availability = await LM.availability();
        }
      } else {
        availability = (await LM.capabilities?.())?.available || "unavailable";
      }

      const allowDownload = Boolean(options.allowDownload);
      const isReady = availability === "available" || availability === "readily";
      const isDownloadable = availability === "downloadable" || availability === "after-download";

      if (!isReady && !(allowDownload && isDownloadable)) {
        throw new Error(`Gemini Nano model not ready on this device (${availability || "unavailable"})`);
      }

      try {
        session = await LM.create({
          ...NANO_IO_OPTIONS,
          initialPrompts: [{ role: "system", content: SURAKSHA_SYSTEM_PROMPT }]
        });
      } catch {
        session = await LM.create({
          initialPrompts: [{ role: "system", content: SURAKSHA_SYSTEM_PROMPT }]
        });
      }

      const text = await session.prompt(query);
      if (!text || !text.trim()) {
        throw new Error("Gemini Nano returned an empty response");
      }
      return {
        source: "ON-DEVICE",
        model: "gemini-nano",
        badgeClass: "badge-ondevice",
        badgeText: "ON-DEVICE • GEMINI NANO",
        text: text.trim()
      };
    }

    // 2. Legacy Chrome Canary Prompt API (window.ai.languageModel)
    const aiObj =
      (typeof window !== "undefined" && window.ai) ||
      (typeof self !== "undefined" && self.ai) ||
      null;

    if (!aiObj || !aiObj.languageModel) {
      throw new Error("Gemini Nano / LanguageModel API not supported on this browser");
    }

    const capabilities = await aiObj.languageModel.capabilities();
    if (capabilities?.available !== "readily" && capabilities?.available !== "available") {
      throw new Error(`Gemini Nano model not downloaded on device (${capabilities?.available || "no"})`);
    }

    session = await aiObj.languageModel.create({
      systemPrompt: SURAKSHA_SYSTEM_PROMPT
    });

    const text = await session.prompt(query);
    if (!text || !text.trim()) {
      throw new Error("Gemini Nano returned an empty response");
    }
    return {
      source: "ON-DEVICE",
      model: "gemini-nano",
      badgeClass: "badge-ondevice",
      badgeText: "ON-DEVICE • GEMINI NANO",
      text: text.trim()
    };
  } finally {
    if (session && typeof session.destroy === "function") {
      try {
        session.destroy();
      } catch {
        /* ignore session cleanup errors */
      }
    }
  }
}
