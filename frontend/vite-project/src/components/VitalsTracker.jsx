import React, { useState, useMemo } from "react";
import {
  loadVitalsLog,
  saveVitalsLog,
  getPrimaryAshaDoctor,
  getCurrentLocalDateTimeInput,
  classifyBP,
  classifySugar,
  isToday,
  formatReadingDateTime,
  formatVitalsSummaryText
} from "../utils/vitalsHelpers";
import {
  HeartPulseIcon,
  DropletIcon,
  PlusIcon,
  AlertTriangleIcon,
  PhoneCallIcon,
  StethoscopeIcon,
  CopyIcon,
  PrinterIcon,
  CheckIcon
} from "./Icons";

const TAG_OPTIONS = [
  { key: "meds_taken", copyKey: "vitalsTagMeds", fallback: "Took medicine" },
  { key: "missed_dose", copyKey: "vitalsTagMissed", fallback: "Missed dose" },
  { key: "dizzy", copyKey: "vitalsTagDizzy", fallback: "Felt dizzy" },
  { key: "headache", copyKey: "vitalsTagHeadache", fallback: "Headache" }
];

const MEAL_OPTIONS = [
  { key: "fasting", short: "F", copyKey: "vitalsMealFasting", fallback: "Fasting" },
  { key: "pp", short: "PP", copyKey: "vitalsMealPP", fallback: "Post-Meal (PP)" },
  { key: "random", short: "R", copyKey: "vitalsMealRandom", fallback: "Random" }
];

export default function VitalsTracker({ lang, copy, onToast }) {
  const isHi = lang === "hi";

  const [readings, setReadings] = useState(() => loadVitalsLog());
  const [activeTab, setActiveTab] = useState("bp"); // "bp" | "sugar"
  const [rangeLimit, setRangeLimit] = useState(14); // 7 | 14 | 30

  // BP form fields
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [pulse, setPulse] = useState("");

  // Sugar form fields
  const [sugarVal, setSugarVal] = useState("");
  const [mealContext, setMealContext] = useState("fasting");

  // Shared form fields
  const [datetime, setDatetime] = useState(() => getCurrentLocalDateTimeInput());
  const [selectedTags, setSelectedTags] = useState([]);

  // Track critical alert triggered right on save OR from today's latest critical reading
  const [justSavedCritical, setJustSavedCritical] = useState(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const toggleTag = (tagKey) => {
    setSelectedTags((prev) =>
      prev.includes(tagKey) ? prev.filter((t) => t !== tagKey) : [...prev, tagKey]
    );
  };

  // Status badge helper
  const getStatusMeta = (r) => {
    const cls =
      r.type === "bp"
        ? classifyBP(r.systolic, r.diastolic)
        : classifySugar(r.value, r.mealContext);
    const labelMap = {
      normal: copy.vitalsStatusNormal || "Normal",
      elevated: copy.vitalsStatusElevated || "Elevated",
      borderline: copy.vitalsStatusBorderline || "Borderline",
      high: copy.vitalsStatusHigh || "High",
      low_danger: copy.vitalsStatusLowDanger || "Low Danger",
      crisis: copy.vitalsStatusUrgent || "Urgent"
    };
    return {
      ...cls,
      label: labelMap[cls.code] || r.status
    };
  };

  // Save Reading
  const handleSaveReading = (e) => {
    e.preventDefault();

    if (!datetime) {
      onToast(copy.vitalsErrDate || "Please select a valid date & time.");
      return;
    }
    const parsedDate = new Date(datetime);
    if (Number.isNaN(parsedDate.getTime())) {
      onToast(copy.vitalsErrDate || "Please select a valid date & time.");
      return;
    }
    const isoDate = parsedDate.toISOString();
    const id = `v_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    let newEntry = null;

    if (activeTab === "bp") {
      const sysNum = Number(systolic);
      const diaNum = Number(diastolic);
      const pulseNum = pulse.trim() ? Number(pulse) : null;

      if (
        !Number.isFinite(sysNum) ||
        !Number.isFinite(diaNum) ||
        sysNum < 50 ||
        sysNum > 300 ||
        diaNum < 30 ||
        diaNum > 200
      ) {
        onToast(
          copy.vitalsErrBP || "Enter valid BP values (Systolic 50–300, Diastolic 30–200)."
        );
        return;
      }

      if (pulseNum !== null && (!Number.isFinite(pulseNum) || pulseNum < 30 || pulseNum > 220)) {
        onToast(copy.vitalsErrPulse || "Pulse must be between 30 and 220 BPM.");
        return;
      }

      const cls = classifyBP(sysNum, diaNum);
      newEntry = {
        id,
        type: "bp",
        datetime: isoDate,
        systolic: Math.round(sysNum),
        diastolic: Math.round(diaNum),
        pulse: pulseNum !== null ? Math.round(pulseNum) : null,
        tags: [...selectedTags],
        status: cls.code
      };

      setSystolic("");
      setDiastolic("");
      setPulse("");
    } else {
      const sNum = Number(sugarVal);
      if (!Number.isFinite(sNum) || sNum < 20 || sNum > 700) {
        onToast(copy.vitalsErrSugar || "Enter a valid Blood Sugar reading (20–700 mg/dL).");
        return;
      }

      const cls = classifySugar(sNum, mealContext);
      newEntry = {
        id,
        type: "sugar",
        datetime: isoDate,
        value: Math.round(sNum),
        mealContext,
        tags: [...selectedTags],
        status: cls.code
      };

      setSugarVal("");
    }

    setSelectedTags([]);
    setDatetime(getCurrentLocalDateTimeInput());

    const nextList = [newEntry, ...readings].sort(
      (a, b) => new Date(b.datetime).getTime() - new Date(a.datetime).getTime()
    );
    setReadings(nextList);
    saveVitalsLog(nextList);
    setHoveredIdx(null);

    const meta = getStatusMeta(newEntry);
    if (meta.isCritical) {
      setJustSavedCritical(newEntry);
    } else {
      setJustSavedCritical(null);
    }

    onToast(copy.vitalsSavedToast || "Reading saved offline on your device.");
  };

  // Delete reading
  const handleDeleteReading = (id) => {
    const nextList = readings.filter((r) => r.id !== id);
    setReadings(nextList);
    saveVitalsLog(nextList);
    if (justSavedCritical && justSavedCritical.id === id) {
      setJustSavedCritical(null);
    }
    onToast(copy.vitalsDeletedToast || "Reading deleted.");
  };

  // Filtered readings for the active tab (newest-first)
  const tabReadings = useMemo(
    () => readings.filter((r) => r.type === activeTab),
    [readings, activeTab]
  );

  // Readings in selected chart range (chronological left-to-right for chart)
  const rangeReadings = useMemo(
    () => tabReadings.slice(0, rangeLimit),
    [tabReadings, rangeLimit]
  );
  const chartData = useMemo(() => [...rangeReadings].reverse(), [rangeReadings]);

  // Determine active Critical Red-Flag Banner
  const criticalReading = useMemo(() => {
    if (justSavedCritical && justSavedCritical.type === activeTab) {
      return justSavedCritical;
    }
    const latest = tabReadings[0];
    if (!latest || !isToday(latest.datetime)) return null;
    const meta = getStatusMeta(latest);
    return meta.isCritical ? latest : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [justSavedCritical, tabReadings, activeTab]);

  const primaryAsha = useMemo(() => getPrimaryAshaDoctor(), [readings, activeTab]);

  // Quick Stats Strip for selected range
  const stats = useMemo(() => {
    if (!rangeReadings.length) return null;
    if (activeTab === "bp") {
      const sys = rangeReadings.map((r) => r.systolic);
      const dia = rangeReadings.map((r) => r.diastolic);
      const avgSys = Math.round(sys.reduce((a, b) => a + b, 0) / sys.length);
      const avgDia = Math.round(dia.reduce((a, b) => a + b, 0) / dia.length);
      const maxSys = Math.max(...sys);
      const maxItem = rangeReadings.find((r) => r.systolic === maxSys) || rangeReadings[0];
      const minSys = Math.min(...sys);
      const minItem = rangeReadings.find((r) => r.systolic === minSys) || rangeReadings[0];
      return {
        avg: `${avgSys}/${avgDia}`,
        high: `${maxItem.systolic}/${maxItem.diastolic}`,
        low: `${minItem.systolic}/${minItem.diastolic}`,
        unit: "mmHg"
      };
    }
    const vals = rangeReadings.map((r) => r.value);
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    return {
      avg: `${avg}`,
      high: `${Math.max(...vals)}`,
      low: `${Math.min(...vals)}`,
      unit: "mg/dL"
    };
  }, [rangeReadings, activeTab]);

  // Copy summary for WhatsApp / Doctor
  const handleCopySummary = () => {
    if (!tabReadings.length) {
      onToast(copy.vitalsNoDataCopy || "Log at least 1 reading first to copy a summary.");
      return;
    }
    const txt = formatVitalsSummaryText(tabReadings, activeTab, copy, isHi);
    const fallbackCopy = () => {
      const ta = document.createElement("textarea");
      ta.value = txt;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        document.execCommand("copy");
        onToast(copy.vitalsCopiedToast || "Summary copied — paste in WhatsApp for your doctor.");
      } catch {
        onToast(isHi ? "कॉपी नहीं हुआ" : "Copy failed");
      }
      document.body.removeChild(ta);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(
        () => onToast(copy.vitalsCopiedToast || "Summary copied — paste in WhatsApp for your doctor."),
        fallbackCopy
      );
    } else {
      fallbackCopy();
    }
  };

  // Print Clinic Sheet
  const handlePrintSheet = () => {
    window.print();
  };

  // Pure Inline SVG Chart Geometry
  const svgChart = useMemo(() => {
    if (chartData.length < 2) return null;
    const W = 640;
    const H = 220;
    const padL = 46;
    const padR = 24;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    if (activeTab === "bp") {
      const allVals = chartData.flatMap((d) => [d.systolic, d.diastolic]);
      const yMin = Math.max(40, Math.floor((Math.min(...allVals, 60) - 10) / 10) * 10);
      const yMax = Math.min(260, Math.ceil((Math.max(...allVals, 140) + 15) / 10) * 10);
      const yRange = Math.max(20, yMax - yMin);

      const xFor = (i) =>
        padL + (chartData.length === 1 ? plotW / 2 : (i / (chartData.length - 1)) * plotW);
      const yFor = (v) => padT + ((yMax - v) / yRange) * plotH;

      const sysPoints = chartData.map((d, i) => `${xFor(i).toFixed(1)},${yFor(d.systolic).toFixed(1)}`).join(" ");
      const diaPoints = chartData.map((d, i) => `${xFor(i).toFixed(1)},${yFor(d.diastolic).toFixed(1)}`).join(" ");

      const sysBandTop = yFor(Math.min(120, yMax));
      const sysBandBot = yFor(Math.max(90, yMin));
      const diaBandTop = yFor(Math.min(80, yMax));
      const diaBandBot = yFor(Math.max(60, yMin));

      const gridTicks = [yMin, Math.round((yMin + yMax) / 2), yMax];

      return {
        W,
        H,
        padL,
        padR,
        padT,
        padB,
        xFor,
        yFor,
        sysPoints,
        diaPoints,
        sysBandTop,
        sysBandBot,
        diaBandTop,
        diaBandBot,
        gridTicks
      };
    }

    // Sugar chart
    const allVals = chartData.map((d) => d.value);
    const yMin = Math.max(20, Math.floor((Math.min(...allVals, 60) - 10) / 10) * 10);
    const yMax = Math.min(700, Math.ceil((Math.max(...allVals, 160) + 20) / 20) * 20);
    const yRange = Math.max(40, yMax - yMin);

    const xFor = (i) =>
      padL + (chartData.length === 1 ? plotW / 2 : (i / (chartData.length - 1)) * plotW);
    const yFor = (v) => padT + ((yMax - v) / yRange) * plotH;

    const linePoints = chartData.map((d, i) => `${xFor(i).toFixed(1)},${yFor(d.value).toFixed(1)}`).join(" ");
    const targetTop = yFor(Math.min(140, yMax));
    const targetBot = yFor(Math.max(70, yMin));
    const gridTicks = [yMin, Math.round((yMin + yMax) / 2), yMax];

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      xFor,
      yFor,
      linePoints,
      targetTop,
      targetBot,
      gridTicks
    };
  }, [chartData, activeTab]);

  const getDotColor = (tone) => {
    if (tone === "critical" || tone === "red") return "#DC2626";
    if (tone === "amber") return "#D97706";
    return "#16A34A";
  };

  const mealLabelFor = (ctx) => {
    const found = MEAL_OPTIONS.find((m) => m.key === ctx);
    if (!found) return ctx;
    return copy[found.copyKey] || found.fallback;
  };

  const mealShortFor = (ctx) => {
    const found = MEAL_OPTIONS.find((m) => m.key === ctx);
    return found ? found.short : "R";
  };

  return (
    <section id="vitals" className="vitals-section">
      <div className="wrap">
        <div className="sec-head no-print">
          <h2>{copy.vitalsHeading || "BP & Sugar Record"}</h2>
          <p>
            {copy.vitalsSubtitle ||
              "Simple daily log for seniors — see clear trends and share with your doctor, 100% offline."}
          </p>
        </div>

        {/* 1. Tab Switcher */}
        <div className="vitals-tabs no-print" role="tablist" aria-label="Vitals type">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "bp"}
            className={`vitals-tab ${activeTab === "bp" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("bp");
              setHoveredIdx(null);
              setJustSavedCritical(null);
            }}
          >
            <HeartPulseIcon size={17} />
            <span>{copy.vitalsTabBP || "Blood Pressure"}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "sugar"}
            className={`vitals-tab ${activeTab === "sugar" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("sugar");
              setHoveredIdx(null);
              setJustSavedCritical(null);
            }}
          >
            <DropletIcon size={17} />
            <span>{copy.vitalsTabSugar || "Blood Sugar"}</span>
          </button>
        </div>

        {/* 2. Quick-Log Form Card */}
        <form className="vitals-card vitals-form-card no-print" onSubmit={handleSaveReading}>
          {activeTab === "bp" ? (
            <div className="vitals-inputs-row">
              <div className="vitals-field">
                <label htmlFor="vSys">{copy.vitalsSystolic || "Systolic (Upper)"}</label>
                <input
                  id="vSys"
                  type="number"
                  inputMode="numeric"
                  min="50"
                  max="300"
                  placeholder="120"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                />
              </div>
              <div className="vitals-field">
                <label htmlFor="vDia">{copy.vitalsDiastolic || "Diastolic (Lower)"}</label>
                <input
                  id="vDia"
                  type="number"
                  inputMode="numeric"
                  min="30"
                  max="200"
                  placeholder="80"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                />
              </div>
              <div className="vitals-field">
                <label htmlFor="vPulse">{copy.vitalsPulse || "Pulse (BPM, Optional)"}</label>
                <input
                  id="vPulse"
                  type="number"
                  inputMode="numeric"
                  min="30"
                  max="220"
                  placeholder="72"
                  value={pulse}
                  onChange={(e) => setPulse(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <div className="vitals-inputs-row sugar-row">
              <div className="vitals-field">
                <label htmlFor="vSugar">{copy.vitalsSugarLabel || "Sugar Reading (mg/dL)"}</label>
                <input
                  id="vSugar"
                  type="number"
                  inputMode="numeric"
                  min="20"
                  max="700"
                  placeholder="110"
                  value={sugarVal}
                  onChange={(e) => setSugarVal(e.target.value)}
                />
              </div>
              <div className="vitals-field">
                <span className="vitals-field-label">
                  {copy.vitalsMealLabel || "Meal Context"}
                </span>
                <div className="vitals-meal-pills" role="group" aria-label="Meal context">
                  {MEAL_OPTIONS.map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      className={`vitals-pill-btn ${mealContext === m.key ? "on" : ""}`}
                      onClick={() => setMealContext(m.key)}
                    >
                      {copy[m.copyKey] || m.fallback}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="vitals-meta-row">
            <div className="vitals-field">
              <label htmlFor="vDate">{copy.vitalsDateTime || "Date & Time"}</label>
              <input
                id="vDate"
                type="datetime-local"
                value={datetime}
                onChange={(e) => setDatetime(e.target.value)}
              />
            </div>
            <div className="vitals-field">
              <span className="vitals-field-label">
                {copy.vitalsNotesLabel || "Optional Notes"}
              </span>
              <div className="vitals-tags-row">
                {TAG_OPTIONS.map((t) => {
                  const active = selectedTags.includes(t.key);
                  return (
                    <button
                      key={t.key}
                      type="button"
                      className={`vitals-tag-chip ${active ? "on" : ""}`}
                      onClick={() => toggleTag(t.key)}
                    >
                      {active ? <CheckIcon size={13} /> : <PlusIcon size={13} />}
                      <span>{copy[t.copyKey] || t.fallback}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button type="submit" className="vitals-save-btn">
            <PlusIcon size={18} />
            <span>{copy.vitalsSaveBtn || "Save Reading"}</span>
          </button>
        </form>

        {/* 3. Critical Red-Flag Emergency Banner */}
        {criticalReading && (
          <div className="vitals-critical-banner no-print" role="alert">
            <div className="vitals-critical-head">
              <span className="vitals-critical-icon" aria-hidden="true">
                <AlertTriangleIcon size={24} />
              </span>
              <div>
                <strong>
                  {criticalReading.type === "bp"
                    ? `${criticalReading.systolic}/${criticalReading.diastolic} mmHg`
                    : `${criticalReading.value} mg/dL`}
                </strong>
                <p>
                  {criticalReading.type === "bp"
                    ? copy.vitalsAlertBPCrisis ||
                      "Very High BP Detected — Sit calmly, rest, and seek urgent medical evaluation. If experiencing chest pain, breathlessness, weakness, or vision changes, call 112 immediately."
                    : criticalReading.value < 70
                    ? copy.vitalsAlertSugarLow ||
                      "Low Blood Sugar Alert — If the person is fully conscious, give quick sugar (glucose water, fruit juice, or 2–3 teaspoons of sugar in water) and recheck in 15 minutes. Never give liquids if unconscious."
                    : copy.vitalsAlertSugarHigh ||
                      "Very High Blood Sugar Alert — Drink plain water if conscious and contact your doctor promptly. Call 112 if vomiting, drowsy, or short of breath."}
                </p>
              </div>
            </div>
            <div className="vitals-critical-actions">
              <a className="btn red" href="tel:112">
                <PhoneCallIcon size={16} />
                <span>{copy.call || "Call 112"}</span>
              </a>
              {primaryAsha ? (
                <a className="btn solid" href={`tel:${primaryAsha.phone}`}>
                  <StethoscopeIcon size={16} />
                  <span>{copy.ashaQuickCallPrefix || "Call Doctor"} ({primaryAsha.name})</span>
                </a>
              ) : (
                <a className="btn" href="#helplines">
                  <StethoscopeIcon size={16} />
                  <span>{copy.ashaQuickCallPrefix || "Call Doctor"}</span>
                </a>
              )}
            </div>
            <p className="vitals-disclaimer">
              {copy.vitalsDisclaimer ||
                "For tracking and general awareness only; never change prescribed medicines without a doctor's advice."}
            </p>
          </div>
        )}

        {/* Print-only Header */}
        <div className="print-only vitals-print-header">
          <h1>{copy.vitalsPrintHeader || "Aarogya360 — BP & Sugar Clinic Report"}</h1>
          <p>
            {activeTab === "bp"
              ? copy.vitalsTabBP || "Blood Pressure"
              : copy.vitalsTabSugar || "Blood Sugar"}{" "}
            • {new Date().toLocaleDateString(isHi ? "hi-IN" : "en-IN")}
          </p>
        </div>

        {/* 4. Doctor-Ready Trend Card */}
        <div className="vitals-card vitals-trend-card">
          <div className="vitals-trend-top">
            <div>
              <h3>{copy.vitalsTrendTitle || "Doctor-Ready Trend"}</h3>
              <span className="vitals-target-hint">
                {activeTab === "bp"
                  ? copy.vitalsTargetBandBP || "Healthy target: 90–120 / 60–80 mmHg"
                  : copy.vitalsTargetBandSugar || "Healthy target: 70–140 mg/dL"}
              </span>
            </div>
            <div className="vitals-range-pills no-print" role="group" aria-label="Chart range">
              {[
                { val: 7, key: "vitalsLast7", fb: "Last 7" },
                { val: 14, key: "vitalsLast14", fb: "Last 14" },
                { val: 30, key: "vitalsLast30", fb: "Last 30" }
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  className={rangeLimit === opt.val ? "on" : ""}
                  onClick={() => {
                    setRangeLimit(opt.val);
                    setHoveredIdx(null);
                  }}
                >
                  {copy[opt.key] || opt.fb}
                </button>
              ))}
            </div>
          </div>

          {stats && (
            <div className="vitals-stats-strip">
              <div className="vitals-stat-item">
                <span>{copy.vitalsAvg || "Average"}</span>
                <b>
                  {stats.avg} <small>{stats.unit}</small>
                </b>
              </div>
              <div className="vitals-stat-item">
                <span>{copy.vitalsHigh || "Highest"}</span>
                <b>
                  {stats.high} <small>{stats.unit}</small>
                </b>
              </div>
              <div className="vitals-stat-item">
                <span>{copy.vitalsLow || "Lowest"}</span>
                <b>
                  {stats.low} <small>{stats.unit}</small>
                </b>
              </div>
            </div>
          )}

          {/* Pure Inline SVG Chart */}
          {svgChart ? (
            <div className="vitals-svg-wrap">
              <div
                className="vitals-svg-scroll"
                tabIndex={0}
                role="region"
                aria-label={copy.vitalsTrendTitle || "Doctor-Ready Trend Chart"}
              >
                <svg
                  viewBox={`0 0 ${svgChart.W} ${svgChart.H}`}
                  className="vitals-svg-chart"
                  role="img"
                  aria-label="Vitals trend chart"
                >
                {/* Healthy Target Band(s) */}
                {activeTab === "bp" ? (
                  <>
                    <rect
                      x={svgChart.padL}
                      y={svgChart.sysBandTop}
                      width={svgChart.W - svgChart.padL - svgChart.padR}
                      height={Math.max(4, svgChart.sysBandBot - svgChart.sysBandTop)}
                      fill="rgba(34, 197, 94, 0.14)"
                    />
                    <rect
                      x={svgChart.padL}
                      y={svgChart.diaBandTop}
                      width={svgChart.W - svgChart.padL - svgChart.padR}
                      height={Math.max(4, svgChart.diaBandBot - svgChart.diaBandTop)}
                      fill="rgba(34, 197, 94, 0.14)"
                    />
                  </>
                ) : (
                  <rect
                    x={svgChart.padL}
                    y={svgChart.targetTop}
                    width={svgChart.W - svgChart.padL - svgChart.padR}
                    height={Math.max(4, svgChart.targetBot - svgChart.targetTop)}
                    fill="rgba(34, 197, 94, 0.15)"
                  />
                )}

                {/* Horizontal Gridlines & Y Labels */}
                {svgChart.gridTicks.map((tick, idx) => {
                  const y = svgChart.yFor(tick);
                  return (
                    <g key={idx}>
                      <line
                        x1={svgChart.padL}
                        y1={y}
                        x2={svgChart.W - svgChart.padR}
                        y2={y}
                        stroke="rgba(20,54,32,0.12)"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={svgChart.padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="11"
                        fill="#5C6E60"
                        fontWeight="700"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                {/* Lines & Dots */}
                {activeTab === "bp" ? (
                  <>
                    <polyline
                      fill="none"
                      stroke="#143620"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={svgChart.sysPoints}
                    />
                    <polyline
                      fill="none"
                      stroke="#B9975B"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={svgChart.diaPoints}
                    />
                    {chartData.map((d, i) => {
                      const cx = svgChart.xFor(i);
                      const cySys = svgChart.yFor(d.systolic);
                      const cyDia = svgChart.yFor(d.diastolic);
                      const { date } = formatReadingDateTime(d.datetime, isHi);
                      const showLabel =
                        chartData.length <= 8 || i === 0 || i === chartData.length - 1 || hoveredIdx === i;
                      return (
                        <g
                          key={d.id}
                          onMouseEnter={() => setHoveredIdx(i)}
                          onClick={() => setHoveredIdx(hoveredIdx === i ? null : i)}
                          style={{ cursor: "pointer" }}
                        >
                          <circle cx={cx} cy={cySys} r="5.5" fill="#143620" stroke="#fff" strokeWidth="1.5" />
                          <circle cx={cx} cy={cyDia} r="5" fill="#B9975B" stroke="#fff" strokeWidth="1.5" />
                          {showLabel && (
                            <text
                              x={cx}
                              y={cySys - 10}
                              textAnchor="middle"
                              fontSize="10.5"
                              fontWeight="800"
                              fill="#143620"
                            >
                              {d.systolic}/{d.diastolic}
                            </text>
                          )}
                          {(chartData.length <= 7 || i === 0 || i === chartData.length - 1 || i % Math.ceil(chartData.length / 5) === 0) && (
                            <text
                              x={cx}
                              y={svgChart.H - 10}
                              textAnchor="middle"
                              fontSize="10.5"
                              fill="#5C6E60"
                            >
                              {date}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </>
                ) : (
                  <>
                    <polyline
                      fill="none"
                      stroke="rgba(20,54,32,0.35)"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                      points={svgChart.linePoints}
                    />
                    {chartData.map((d, i) => {
                      const cx = svgChart.xFor(i);
                      const cy = svgChart.yFor(d.value);
                      const meta = getStatusMeta(d);
                      const color = getDotColor(meta.tone);
                      const { date } = formatReadingDateTime(d.datetime, isHi);
                      const showLabel =
                        chartData.length <= 8 || i === 0 || i === chartData.length - 1 || hoveredIdx === i;
                      return (
                        <g
                          key={d.id}
                          onMouseEnter={() => setHoveredIdx(i)}
                          onClick={() => setHoveredIdx(hoveredIdx === i ? null : i)}
                          style={{ cursor: "pointer" }}
                        >
                          <circle cx={cx} cy={cy} r="6" fill={color} stroke="#fff" strokeWidth="1.8" />
                          {showLabel && (
                            <text
                              x={cx}
                              y={cy - 10}
                              textAnchor="middle"
                              fontSize="10.5"
                              fontWeight="800"
                              fill="#122A1B"
                            >
                              {d.value} ({mealShortFor(d.mealContext)})
                            </text>
                          )}
                          {(chartData.length <= 7 || i === 0 || i === chartData.length - 1 || i % Math.ceil(chartData.length / 5) === 0) && (
                            <text
                              x={cx}
                              y={svgChart.H - 10}
                              textAnchor="middle"
                              fontSize="10.5"
                              fill="#5C6E60"
                            >
                              {date}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </>
                )}
                </svg>
              </div>

              {activeTab === "bp" && (
                <div className="vitals-legend">
                  <span>
                    <i style={{ background: "#143620" }}></i> {copy.vitalsSystolic || "Systolic"}
                  </span>
                  <span>
                    <i style={{ background: "#B9975B" }}></i> {copy.vitalsDiastolic || "Diastolic"}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="vitals-empty-chart">
              {copy.vitalsNeedMore || "Log at least 2 readings to see your trend chart."}
            </div>
          )}

          {/* 5. Doctor Sharing & Clinic Print */}
          <div className="vitals-share-actions no-print">
            <button type="button" className="btn solid" onClick={handleCopySummary}>
              <CopyIcon size={16} />
              <span>{copy.vitalsCopyBtn || "Copy for Doctor / WhatsApp"}</span>
            </button>
            <button type="button" className="btn" onClick={handlePrintSheet}>
              <PrinterIcon size={16} />
              <span>{copy.vitalsPrintBtn || "Print Clinic Sheet"}</span>
            </button>
          </div>
        </div>

        {/* 6. Recent Readings Log */}
        <div className="vitals-card vitals-log-card">
          <h3>{copy.vitalsRecentTitle || "Recent Readings"}</h3>

          {tabReadings.length === 0 ? (
            <p className="vitals-empty-log">
              {copy.vitalsEmptyLog || "No readings logged yet. Add your first reading above."}
            </p>
          ) : (
            <div className="vitals-log-list">
              {tabReadings.map((r) => {
                const { date, time } = formatReadingDateTime(r.datetime, isHi);
                const meta = getStatusMeta(r);
                return (
                  <div key={r.id} className="vitals-log-item">
                    <div className="vitals-log-main">
                      <div className="vitals-log-val-row">
                        <strong className="vitals-log-val">
                          {r.type === "bp"
                            ? `${r.systolic}/${r.diastolic} mmHg`
                            : `${r.value} mg/dL`}
                        </strong>
                        {r.type === "bp" && r.pulse && (
                          <span className="vitals-pulse-badge">
                            <HeartPulseIcon size={12} />
                            <span>{r.pulse} BPM</span>
                          </span>
                        )}
                        {r.type === "sugar" && (
                          <span className="vitals-meal-badge">
                            {mealLabelFor(r.mealContext)}
                          </span>
                        )}
                        <span className={`vitals-status-badge tone-${meta.tone}`}>
                          {meta.label}
                        </span>
                      </div>

                      <div className="vitals-log-dt">
                        {date} • {time}
                      </div>

                      {r.tags && r.tags.length > 0 && (
                        <div className="vitals-log-tags">
                          {r.tags.map((t) => {
                            const opt = TAG_OPTIONS.find((o) => o.key === t);
                            return (
                              <span key={t} className="vitals-log-tag">
                                {(opt && copy[opt.copyKey]) || (opt && opt.fallback) || t}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      className="vitals-del-btn no-print"
                      onClick={() => handleDeleteReading(r.id)}
                      aria-label={copy.vitalsDeleteBtn || "Delete"}
                    >
                      {copy.vitalsDeleteBtn || "Delete"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
