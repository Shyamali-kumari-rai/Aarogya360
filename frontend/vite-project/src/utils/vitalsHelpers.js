export const VITALS_STORAGE_KEY = "suraksha_vitals_log_v1";
export const ASHA_STORAGE_KEY = "suraksha_asha_doctor_v1";

/**
 * Safely load vitals readings array from localStorage (newest-first).
 */
export function loadVitalsLog() {
  try {
    const raw = localStorage.getItem(VITALS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Safely persist vitals readings array to localStorage.
 */
export function saveVitalsLog(list) {
  try {
    localStorage.setItem(VITALS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota / private mode errors gracefully
  }
}

/**
 * Read primary ASHA / Doctor contact from localStorage if saved.
 */
export function getPrimaryAshaDoctor() {
  try {
    const raw = localStorage.getItem(ASHA_STORAGE_KEY);
    if (!raw) return null;
    const list = JSON.parse(raw);
    if (!Array.isArray(list) || !list.length) return null;
    return list.find((c) => c.isPrimary) || list[0];
  } catch {
    return null;
  }
}

/**
 * Return current local date/time formatted for <input type="datetime-local"> (YYYY-MM-DDTHH:mm).
 */
export function getCurrentLocalDateTimeInput() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}`;
}

/**
 * Classify Blood Pressure reading.
 * Returns { code: "normal" | "elevated" | "high" | "crisis", tone: "green" | "amber" | "red" | "critical", isCritical: boolean }
 */
export function classifyBP(systolic, diastolic) {
  if (systolic >= 180 || diastolic >= 120) {
    return { code: "crisis", tone: "critical", isCritical: true };
  }
  if (systolic >= 140 || diastolic >= 90) {
    return { code: "high", tone: "red", isCritical: false };
  }
  if (systolic >= 120 || diastolic >= 80) {
    return { code: "elevated", tone: "amber", isCritical: false };
  }
  return { code: "normal", tone: "green", isCritical: false };
}

/**
 * Classify Blood Sugar reading (mg/dL) based on mealContext ("fasting" | "pp" | "random").
 * Returns { code: "low_danger" | "crisis" | "normal" | "borderline" | "high", tone: "critical" | "green" | "amber" | "red", isCritical: boolean }
 */
export function classifySugar(value, mealContext = "fasting") {
  if (value < 70) {
    return { code: "low_danger", tone: "critical", isCritical: true };
  }
  if (value >= 300) {
    return { code: "crisis", tone: "critical", isCritical: true };
  }
  if (mealContext === "fasting") {
    if (value <= 99) return { code: "normal", tone: "green", isCritical: false };
    if (value <= 125) return { code: "borderline", tone: "amber", isCritical: false };
    return { code: "high", tone: "red", isCritical: false };
  }
  // Post-Meal (PP) or Random
  if (value <= 139) return { code: "normal", tone: "green", isCritical: false };
  if (value <= 199) return { code: "borderline", tone: "amber", isCritical: false };
  return { code: "high", tone: "red", isCritical: false };
}

/**
 * Check if an ISO datetime string falls on today's local calendar date.
 */
export function isToday(isoStr) {
  if (!isoStr) return false;
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

/**
 * Format ISO datetime into a crisp human-readable date & time string.
 */
export function formatReadingDateTime(isoStr, isHi = false) {
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return { date: isoStr, time: "" };
  const locale = isHi ? "hi-IN" : "en-IN";
  return {
    date: d.toLocaleDateString(locale, { day: "numeric", month: "short" }),
    time: d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })
  };
}

/**
 * Format up to last 14 readings for WhatsApp / Doctor sharing.
 */
export function formatVitalsSummaryText(readings, activeTab, copy, isHi) {
  const subset = readings.slice(0, 14);
  const tagLabels = {
    meds_taken: copy.vitalsTagMeds || "Took medicine",
    missed_dose: copy.vitalsTagMissed || "Missed dose",
    dizzy: copy.vitalsTagDizzy || "Felt dizzy",
    headache: copy.vitalsTagHeadache || "Headache"
  };
  const statusLabels = {
    normal: copy.vitalsStatusNormal || "Normal",
    elevated: copy.vitalsStatusElevated || "Elevated",
    borderline: copy.vitalsStatusBorderline || "Borderline",
    high: copy.vitalsStatusHigh || "High",
    low_danger: copy.vitalsStatusLowDanger || "Low Danger",
    crisis: copy.vitalsStatusUrgent || "Urgent"
  };
  const mealLabels = {
    fasting: copy.vitalsMealFasting || "Fasting",
    pp: copy.vitalsMealPP || "Post-Meal (PP)",
    random: copy.vitalsMealRandom || "Random"
  };

  if (activeTab === "bp") {
    const sysVals = subset.map((r) => r.systolic);
    const diaVals = subset.map((r) => r.diastolic);
    const avgSys = Math.round(sysVals.reduce((a, b) => a + b, 0) / sysVals.length);
    const avgDia = Math.round(diaVals.reduce((a, b) => a + b, 0) / diaVals.length);
    const lines = subset.map((r, i) => {
      const { date, time } = formatReadingDateTime(r.datetime, isHi);
      const pulseStr = r.pulse ? ` | Pulse: ${r.pulse} BPM` : "";
      const tagsStr =
        r.tags && r.tags.length
          ? ` [${r.tags.map((t) => tagLabels[t] || t).join(", ")}]`
          : "";
      return `${i + 1}. ${date} ${time} — ${r.systolic}/${r.diastolic} mmHg${pulseStr} (${
        statusLabels[r.status] || r.status
      })${tagsStr}`;
    });
    return [
      `🩺 Aarogya360 — ${copy.vitalsTabBP || "Blood Pressure"} (${subset.length} readings)`,
      `Average: ${avgSys}/${avgDia} mmHg`,
      "",
      ...lines,
      "",
      copy.vitalsDisclaimer ||
        "For tracking and general awareness only; never change prescribed medicines without a doctor's advice."
    ].join("\n");
  }

  const vals = subset.map((r) => r.value);
  const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const lines = subset.map((r, i) => {
    const { date, time } = formatReadingDateTime(r.datetime, isHi);
    const mealStr = mealLabels[r.mealContext] || r.mealContext;
    const tagsStr =
      r.tags && r.tags.length
        ? ` [${r.tags.map((t) => tagLabels[t] || t).join(", ")}]`
        : "";
    return `${i + 1}. ${date} ${time} — ${r.value} mg/dL (${mealStr}) — ${
      statusLabels[r.status] || r.status
    }${tagsStr}`;
  });
  return [
    `🩺 Aarogya360 — ${copy.vitalsTabSugar || "Blood Sugar"} (${subset.length} readings)`,
    `Average: ${avg} mg/dL | Lowest: ${min} | Highest: ${max}`,
    "",
    ...lines,
    "",
    copy.vitalsDisclaimer ||
      "For tracking and general awareness only; never change prescribed medicines without a doctor's advice."
  ].join("\n");
}
