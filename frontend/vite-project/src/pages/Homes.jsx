import { useState, useEffect, useRef } from "react";
import { useLanguage } from "../context/LanguageContext";
import { GUIDES, I18N } from "../utils/data";
import { ALL_ASK_PROTOCOLS, getMedicineProfile } from "../utils/askProtocols";
import { findBestMatches, scoreGuide } from "../utils/voiceMatcher";
import { askSurakshaHybrid } from "../services/ai/hybridRouter";
import MadadLocationTracker from "../components/MadadLocationTracker";
import AshaDoctorCard from "../components/AshaDoctorCard";
import AshaDoctorModal from "../components/AshaDoctorModal";
import VitalsTracker from "../components/VitalsTracker";
import {
  loadAshaContacts,
  saveAshaContacts,
  getPrimaryAshaContact
} from "../utils/ashaStorage";
import heroCareImg from "../assets/images/hero-care.jpg";
import teamTrainingImg from "../assets/images/team-training.jpg";
import clinicBannerImg from "../assets/images/clinic-banner.jpg";
import {
  MedicalCrossIcon,
  ShieldPulseIcon,
  PhoneCallIcon,
  MicIcon,
  StopSquareIcon,
  StethoscopeIcon,
  VolumeIcon,
  CopyIcon,
  CpuSparkIcon,
  PillIcon,
  AlertTriangleIcon,
  ClockIcon,
  CheckCircleIcon,
  CheckIcon,
  MapPinIcon,
  MessageSquareIcon,
  BeaconAlertIcon,
  SearchIcon,
  PlayIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  ChevronDownIcon,
  CloseIcon,
  PlusIcon,
  DownloadIcon,
  RefreshIcon,
  LockIcon,
  QuoteMarkIcon,
  HeartPulseIcon
} from "../components/Icons";

const GUIDE_CAT_GROUPS = {
  all: null,
  trauma: ["bite", "burn", "wound", "bone", "eye"],
  critical: ["airway", "heart", "neuro", "metabolic"],
  hazards: ["heat", "electric", "water", "poison"]
};

const TESTIMONIALS = [
  {
    en: "When my neighbour fainted during power cuts with zero mobile tower signal, Suraksha gave us clear step-by-step low-sugar first aid in Hindi and let us call our village ASHA worker in one tap.",
    hi: "जब बिजली जाने और नेटवर्क न होने पर मेरे पड़ोसी को चक्कर आया, तब सुरक्षा ने हिंदी में साफ़ स्टेप्स दिखाए और एक टैप में गाँव की आशा कार्यकर्ता को कॉल करवा दिया।",
    name: "Rajeshwar Verma",
    nameHi: "राजेश्वर वर्मा",
    role: "Community Responder, Satna MP",
    roleHi: "सामुदायिक सहायक, सतना (म.प्र.)",
    initials: "RV"
  },
  {
    en: "The Madad SMS feature with our pinned village road landmark helped family reach us within 15 minutes during a highway emergency, even when mobile data was completely down.",
    hi: "बिना इंटरनेट के पिन की हुई लोकेशन के साथ मदद SMS भेजने से हाईवे की आपात स्थिति में परिवार 15 मिनट में हम तक पहुँच गया।",
    name: "Sunita Kumari",
    nameHi: "सुनीता कुमारी",
    role: "ASHA Health Worker, Nalanda",
    roleHi: "आशा कार्यकर्ता, नालंदा",
    initials: "SK"
  },
  {
    en: "Having exact OTC medicine guidance, side-effect warnings, and a daily BP & Sugar trend chart offline makes caring for my parents at home clear and stress-free.",
    hi: "सही दवाई, साइड-इफेक्ट की सावधानी और ऑफ़लाइन बीपी-शुगर चार्ट साथ होने से घर पर माता-पिता की देखभाल बहुत आसान हो गई है।",
    name: "Dr. Arvind Kulkarni",
    nameHi: "डॉ. अरविंद कुलकर्णी",
    role: "Primary Care Physician, Nashik",
    roleHi: "प्राथमिक स्वास्थ्य चिकित्सक, नासिक",
    initials: "AK"
  }
];

export default function Homes({ isAboutFaqOpen = false, onCloseAboutFaq = () => {} }) {
  const { lang, copy } = useLanguage();
  const isHi = lang === "hi";

  const [isAllGuidesOpen, setIsAllGuidesOpen] = useState(false);
  const [modalGuideSearch, setModalGuideSearch] = useState("");
  const [activeGuideCat, setActiveGuideCat] = useState("all");
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  // Clean leading glyphs from translation strings so SVG icons stay crisp
  const stripLeadingGlyph = (s) => (s || "").replace(/^[✓＋+↗★\s]+/u, "").replace(/[↗\s]+$/u, "");

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Scroll-reveal animation observer
  useEffect(() => {
    const els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;
    if (typeof IntersectionObserver === "undefined") {
      els.forEach((el) => el.classList.add("revealed"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isAboutFaqOpen && !isAllGuidesOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (isAboutFaqOpen) onCloseAboutFaq();
        if (isAllGuidesOpen) setIsAllGuidesOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAboutFaqOpen, onCloseAboutFaq, isAllGuidesOpen]);

  // Toast notification state
  const [toastMsg, setToastMsg] = useState("");
  const toastTimeoutRef = useRef(null);

  const showToast = (msg) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMsg(msg);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMsg("");
    }, 2600);
  };

  // ================= ASHA / DOCTOR QUICK-CALL =================
  const [ashaContacts, setAshaContacts] = useState(() => loadAshaContacts());
  const [ashaModalOpen, setAshaModalOpen] = useState(false);
  const [editingAshaContact, setEditingAshaContact] = useState(null);

  const primaryAshaContact = getPrimaryAshaContact(ashaContacts);

  const handleOpenAddAsha = () => {
    if (ashaContacts.length >= 2) {
      showToast(
        copy.ashaErrMax ||
          "You can save up to 2 contacts (1 ASHA Worker + 1 Local Doctor)."
      );
      return;
    }
    setEditingAshaContact(null);
    setAshaModalOpen(true);
  };

  const handleOpenEditAsha = (contact) => {
    setEditingAshaContact(contact);
    setAshaModalOpen(true);
  };

  const handleCloseAshaModal = () => {
    setAshaModalOpen(false);
    setEditingAshaContact(null);
  };

  const handleSaveAshaContact = (contactData) => {
    const wasEditing = Boolean(editingAshaContact);
    setAshaContacts((prev) => {
      const isEditing = prev.some((c) => c.id === contactData.id);
      let next;
      if (isEditing) {
        next = prev.map((c) => (c.id === contactData.id ? contactData : c));
      } else {
        next = [...prev, contactData].slice(0, 2);
      }

      if (contactData.isPrimary) {
        next = next.map((c) => ({
          ...c,
          isPrimary: c.id === contactData.id
        }));
      } else if (next.length > 0 && !next.some((c) => c.isPrimary)) {
        next[0] = { ...next[0], isPrimary: true };
      }

      saveAshaContacts(next);
      return next;
    });

    setAshaModalOpen(false);
    setEditingAshaContact(null);
    showToast(
      wasEditing
        ? copy.ashaToastUpdated || "ASHA / Doctor contact updated."
        : copy.ashaToastSaved || "ASHA / Doctor contact saved offline."
    );
  };

  const handleDeleteAshaContact = (contactId) => {
    setAshaContacts((prev) => {
      const next = prev.filter((c) => c.id !== contactId);
      if (next.length > 0 && !next.some((c) => c.isPrimary)) {
        next[0] = { ...next[0], isPrimary: true };
      }
      saveAshaContacts(next);
      return next;
    });
    showToast(copy.ashaToastDeleted || "Contact removed.");
  };

  // Helper getters for guides
  const getGuideTitle = (g) => (isHi ? g.hi : g.en);
  const getGuideSteps = (g) => (isHi ? g.hiSteps : g.enSteps);
  const getGuideDesc = (g) => (isHi ? g.hiD : g.enD);
  const getGuideDont = (g) => (isHi ? g.hiDont : g.enDont);

  // Search & Active Guide State
  const [askInput, setAskInput] = useState("");
  const [currentGuideId, setCurrentGuideId] = useState(null);
  const [currentAskId, setCurrentAskId] = useState(null);
  const [searchGuideQuery, setSearchGuideQuery] = useState("");
  const [recentList, setRecentList] = useState(() => {
    try {
      const saved = localStorage.getItem("suraksha_recent_checks");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const pushRecent = (id) => {
    setRecentList((prev) => {
      const filtered = prev.filter((x) => x !== id);
      const updated = [id, ...filtered].slice(0, 4);
      try {
        localStorage.setItem("suraksha_recent_checks", JSON.stringify(updated));
      } catch {
        /* ignore storage quota error */
      }
      return updated;
    });
  };

  // AI Assistance State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  const [noMatchQuery, setNoMatchQuery] = useState("");

  const handleAskAI = async (queryText) => {
    const q = (queryText || askInput || "Emergency first aid guidance").trim();
    setAiLoading(true);
    try {
      const res = await askSurakshaHybrid(q, { lang: isHi ? "hi" : "en" });
      setAiResponse(res);
    } catch {
      setAiResponse({
        source: "ON-DEVICE",
        badgeClass: "badge-ondevice",
        badgeText: "ON-DEVICE • AI",
        text: isHi
          ? "मरीज को शांत और सुरक्षित स्थिति में रखें। किसी भी गंभीर आपात स्थिति में तुरंत 112 पर कॉल करें।"
          : "Keep the patient calm and in a safe position. In a serious emergency, call 112 immediately."
      });
    } finally {
      setAiLoading(false);
    }
  };

  // Keep only the 15 core emergency guides in the directory
  const DIRECTORY_GUIDES = GUIDES.filter((g) => g.id !== "mirgi" && g.id !== "zeher").slice(0, 15);

  const handleSelectGuide = (id, scroll = false) => {
    const isInDirectory = DIRECTORY_GUIDES.some((g) => g.id === id);
    if (isInDirectory) {
      setCurrentGuideId(id);
    }
    setCurrentAskId(id);
    setNoMatchQuery("");
    setAiResponse(null);
    pushRecent(id);

    if (scroll && isInDirectory) {
      setTimeout(() => {
        const detailEl = document.getElementById("detail");
        if (detailEl) {
          detailEl.scrollIntoView({ behavior: "smooth", block: "start" });
          detailEl.classList.remove("flash");
          void detailEl.offsetWidth;
          detailEl.classList.add("flash");
        }
      }, 50);
    }
  };

  const handleQuickAsk = (id) => {
    handleSelectGuide(id, false);
    const askEl = document.getElementById("ask");
    if (askEl) askEl.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // Unified query execution for both typed Ask Suraksha & Voice Mic
  const runAskQuery = (rawQuery) => {
    const trimmed = (rawQuery || "").trim();
    const askFormEl = document.getElementById("askForm");

    if (!trimmed) {
      if (askFormEl) {
        askFormEl.classList.remove("invalid");
        void askFormEl.offsetWidth;
        askFormEl.classList.add("invalid");
        setTimeout(() => askFormEl.classList.remove("invalid"), 1400);
      }
      showToast(
        isHi
          ? "पहले लिखें कि क्या हुआ — या नीचे कोई चिप दबाएँ"
          : "Type what happened first — or tap a chip below"
      );
      return;
    }

    const matches = findBestMatches(trimmed, ALL_ASK_PROTOCOLS);
    const best = matches.length > 0 ? matches[0] : null;
    const bestScore = best ? scoreGuide(best, trimmed) : 0;

    if (best && bestScore >= 20) {
      handleSelectGuide(best.id, false);
    } else {
      setCurrentAskId(null);
      setNoMatchQuery(trimmed);
      setAiResponse(null);
      handleAskAI(trimmed);
    }
  };

  const handleAskSubmit = (e) => {
    if (e) e.preventDefault();
    runAskQuery(askInput);
  };

  // Speech Recognition (Voice Ask — Online + Chrome On-Device Offline)
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState(null);
  const [localSpeechState, setLocalSpeechState] = useState("unknown");
  const recogRef = useRef(null);
  const transcriptRef = useRef("");
  const voiceSubmittedRef = useRef(false);
  const voiceErroredRef = useRef(false);
  const localRetryUsedRef = useRef(false);

  const stopSpeechSynthesis = () => {
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
    setIsSpeaking(false);
  };

  useEffect(() => {
    let active = true;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR && typeof SR.available === "function") {
      SR.available({ langs: [isHi ? "hi-IN" : "en-IN"], processLocally: true })
        .then((res) => {
          if (active && typeof res === "string") setLocalSpeechState(res);
        })
        .catch(() => {
          if (active) setLocalSpeechState("unavailable");
        });
    }
    return () => {
      active = false;
    };
  }, [isHi]);

  const handleInstallOfflineVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR || typeof SR.install !== "function") return;
    setLocalSpeechState("downloading");
    try {
      const ok = await SR.install({
        langs: [isHi ? "hi-IN" : "en-IN"],
        processLocally: true
      });
      setLocalSpeechState(ok ? "available" : "unavailable");
      showToast(
        ok
          ? isHi
            ? "ऑफ़लाइन वॉइस पैक डाउनलोड हो गया — अब बिना नेट के माइक चलेगा!"
            : "Offline voice pack ready — mic now works without internet!"
          : isHi
          ? "ऑफ़लाइन वॉइस पैक इंस्टॉल नहीं हो सका।"
          : "Could not install offline voice pack."
      );
    } catch {
      setLocalSpeechState("unavailable");
      showToast(
        isHi
          ? "ऑफ़लाइन वॉइस पैक इंस्टॉल नहीं हो सका।"
          : "Offline voice pack installation failed."
      );
    }
  };

  const startVoiceRecognition = (forceLocal = false) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      const msg = isHi
        ? "इस ब्राउज़र में वॉइस उपलब्ध नहीं है — कृपया लिखें या नीचे टैप करें:"
        : "Voice recognition is not supported in this browser — type above or tap below:";
      setVoiceStatus({ type: "error", text: msg, showOfflineTray: true });
      showToast(msg);
      const inputEl = document.getElementById("askInput");
      if (inputEl) inputEl.focus();
      return;
    }

    if (recogRef.current) {
      try {
        recogRef.current.abort();
      } catch {
        /* ignore stale cleanup */
      }
      recogRef.current = null;
    }

    const offlineNow = typeof navigator !== "undefined" && navigator.onLine === false;
    const useLocal = forceLocal || offlineNow;

    try {
      const recog = new SR();
      const supportsProcessLocally = "processLocally" in recog;

      if (offlineNow && (!supportsProcessLocally || localSpeechState === "unavailable" || localSpeechState === "downloadable")) {
        const msg = isHi
          ? "इंटरनेट बंद है और इस ब्राउज़र में ऑफ़लाइन वॉइस पैक नहीं है — ऊपर लिखें या नीचे 1-टैप चुनें:"
          : "Internet is off and no offline voice pack is installed on this browser — type above or tap an emergency below:";
        setVoiceStatus({ type: "error", text: msg, showOfflineTray: true });
        showToast(msg);
        const inputEl = document.getElementById("askInput");
        if (inputEl) inputEl.focus();
        return;
      }

      recogRef.current = recog;
      recog.lang = isHi ? "hi-IN" : "en-IN";
      recog.interimResults = true;
      recog.continuous = false;
      recog.maxAlternatives = 3;
      if (useLocal && supportsProcessLocally) {
        recog.processLocally = true;
      }

      transcriptRef.current = "";
      voiceSubmittedRef.current = false;
      voiceErroredRef.current = false;

      recog.onstart = () => {
        setIsListening(true);
        setVoiceStatus({
          type: "listening",
          text: isHi
            ? `${useLocal ? "ऑफ़लाइन " : ""}सुन रहा हूँ… अपनी समस्या बोलें (बंद करने के लिए माइक बटन दबाएँ)`
            : `Listening${useLocal ? " offline" : ""}… speak the emergency now (tap stop when done)`
        });
      };

      recog.onresult = (ev) => {
        let finalTxt = "";
        let interimTxt = "";
        let hasFinal = false;

        for (let i = 0; i < ev.results.length; i++) {
          const res = ev.results[i];
          const text = res[0]?.transcript || "";
          if (res.isFinal) {
            finalTxt += (finalTxt ? " " : "") + text;
            hasFinal = true;
          } else {
            interimTxt += (interimTxt ? " " : "") + text;
          }
        }

        const combined = [finalTxt.trim(), interimTxt.trim()]
          .filter(Boolean)
          .join(" ")
          .trim();

        if (combined) {
          transcriptRef.current = combined;
          setAskInput(combined);
          setVoiceStatus({
            type: "listening",
            text: `“${combined}”`
          });
        }

        if (hasFinal && combined) {
          let chosen = combined;
          const lastResult = ev.results[ev.results.length - 1];
          if (lastResult && lastResult.length > 1) {
            for (let a = 0; a < lastResult.length; a++) {
              const altText = (lastResult[a]?.transcript || "").trim();
              if (!altText) continue;
              const altMatch = findBestMatches(altText, ALL_ASK_PROTOCOLS);
              if (altMatch.length > 0 && scoreGuide(altMatch[0], altText) >= 35) {
                chosen = altText;
                break;
              }
            }
          }

          transcriptRef.current = chosen;
          setAskInput(chosen);
          voiceSubmittedRef.current = true;
          setIsListening(false);
          setVoiceStatus({
            type: "info",
            text: isHi ? `सुना: “${chosen}”` : `Heard: “${chosen}”`
          });

          try {
            recog.stop();
          } catch {
            /* ignore stop error */
          }
          recogRef.current = null;
          runAskQuery(chosen);
        }
      };

      recog.onerror = (ev) => {
        const err = ev && ev.error ? ev.error : "";
        if (err === "aborted" && transcriptRef.current.trim()) return;

        setIsListening(false);
        recogRef.current = null;

        if (
          (err === "network" || err === "service-not-allowed") &&
          !useLocal &&
          !localRetryUsedRef.current &&
          supportsProcessLocally &&
          localSpeechState === "available"
        ) {
          localRetryUsedRef.current = true;
          startVoiceRecognition(true);
          return;
        }

        voiceErroredRef.current = true;

        let msg;
        let showOfflineTray = false;
        if (err === "not-allowed" || err === "service-not-allowed") {
          msg = isHi
            ? "माइक की अनुमति बंद है — ब्राउज़र सेटिंग में Microphone Allow करें या नीचे चुनें:"
            : "Microphone blocked — allow Microphone in browser settings, or tap below:";
          showOfflineTray = true;
        } else if (err === "audio-capture") {
          msg = isHi
            ? "कोई माइक्रोफ़ोन नहीं मिला — कृपया लिखें या नीचे 1-टैप चुनें:"
            : "No microphone detected — please type above or tap below:";
          showOfflineTray = true;
        } else if (err === "network" || err === "language-not-supported") {
          msg = isHi
            ? "बिना इंटरनेट के ब्राउज़र वॉइस काम नहीं करती (ऑफ़लाइन पैक नहीं है) — लिखें या नीचे 1-टैप चुनें:"
            : "Voice-to-text requires internet unless an offline voice pack is installed — type above or tap below:";
          showOfflineTray = true;
        } else if (err === "no-speech") {
          msg = isHi
            ? "आवाज़ सुनाई नहीं दी — माइक दबाकर पास में साफ़ बोलें।"
            : "No speech heard — tap the mic and speak clearly.";
        } else {
          msg = isHi
            ? "आवाज़ समझ नहीं आई — फिर से प्रयास करें या नीचे चुनें:"
            : "Could not hear clearly — tap mic to retry or tap below:";
          showOfflineTray = true;
        }

        setVoiceStatus({ type: "error", text: msg, showOfflineTray });
        showToast(msg);
      };

      recog.onend = () => {
        setIsListening(false);
        recogRef.current = null;

        if (!voiceSubmittedRef.current && transcriptRef.current.trim()) {
          const spoken = transcriptRef.current.trim();
          voiceSubmittedRef.current = true;
          setVoiceStatus({
            type: "info",
            text: isHi ? `सुना: “${spoken}”` : `Heard: “${spoken}”`
          });
          runAskQuery(spoken);
        } else if (!voiceSubmittedRef.current && !voiceErroredRef.current) {
          setVoiceStatus({
            type: "error",
            text: isHi
              ? "आवाज़ सुनाई नहीं दी — माइक दबाकर दोबारा बोलें।"
              : "No speech heard — tap the mic and speak again."
          });
        }
      };

      recog.start();
      setIsListening(true);
      setVoiceStatus({
        type: "listening",
        text: isHi
          ? `${useLocal ? "ऑफ़लाइन " : ""}सुन रहा हूँ… अपनी समस्या बोलें`
          : `Listening${useLocal ? " offline" : ""}… speak the emergency now`
      });
      showToast(isHi ? "सुन रहा हूँ… आपात स्थिति बोलें" : "Listening… speak the emergency now");
    } catch {
      setIsListening(false);
      recogRef.current = null;
      const msg = isHi
        ? "माइक शुरू नहीं हो सका — कृपया लिखें या नीचे चुनें:"
        : "Mic could not start — please type above or tap below:";
      setVoiceStatus({ type: "error", text: msg, showOfflineTray: true });
      showToast(msg);
    }
  };

  const handleVoiceAsk = () => {
    if (isListening) {
      if (recogRef.current) {
        try {
          recogRef.current.stop();
        } catch {
          setIsListening(false);
          recogRef.current = null;
        }
      } else {
        setIsListening(false);
      }
      return;
    }

    stopSpeechSynthesis();
    localRetryUsedRef.current = false;
    startVoiceRecognition(false);
  };

  // Speech Synthesis (Read steps aloud)
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSpeakSteps = (guide) => {
    if (!("speechSynthesis" in window)) {
      showToast(isHi ? "इस ब्राउज़र में आवाज़ उपलब्ध नहीं है" : "Voice is not available in this browser");
      return;
    }

    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      showToast(isHi ? "सुनाना बंद कर दिया" : "Stopped reading");
      return;
    }

    window.speechSynthesis.cancel();
    const st = getGuideSteps(guide);
    const textToSpeak = `${getGuideTitle(guide)}. ${st.join(". ")}`;

    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = isHi ? "hi-IN" : "en-IN";
    utter.rate = 0.92;

    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utter);
    setIsSpeaking(true);
    showToast(isHi ? "स्टेप्स सुनाए जा रहे हैं…" : "Reading the steps aloud…");
  };

  const handleHeroVoiceOverview = () => {
    if (!("speechSynthesis" in window)) {
      const askEl = document.getElementById("ask");
      if (askEl) askEl.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      showToast(isHi ? "ऑडियो बंद किया गया" : "Audio stopped");
      return;
    }
    const summaryText = isHi
      ? "सुरक्षा एक ऑफ़लाइन फ़र्स्ट-एड AI है। बिना इंटरनेट भी आप 15 मुख्य आपात गाइड, दवाई की जानकारी, और गाँव की आशा कार्यकर्ता या 112 पर तुरंत कॉल कर सकते हैं।"
      : "Suraksha is an offline-first emergency care guide. Even without internet, you can search 15 critical protocols, see tailored medicine names and side effects, send GPS SMS alerts, and dial your ASHA doctor or 112 in one tap.";
    const utter = new SpeechSynthesisUtterance(summaryText);
    utter.lang = isHi ? "hi-IN" : "en-IN";
    utter.rate = 0.95;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
    setIsSpeaking(true);
    showToast(isHi ? "सुरक्षा परिचय सुनें…" : "Playing audio overview…");
  };

  // Copy Steps to Clipboard
  const handleCopySteps = (guide) => {
    const st = getGuideSteps(guide);
    const txt = `Suraksha — ${getGuideTitle(guide)}\n${getGuideTitle(guide)}. ${st.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\nDo NOT: ${getGuideDont(guide)}\n\nIn serious emergency, call 112 immediately.`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(
        () => showToast(isHi ? "स्टेप्स कॉपी हो गए — WhatsApp पर भेजें" : "Steps copied — share them on WhatsApp"),
        () => showToast(isHi ? "कॉपी नहीं हुआ" : "Copy failed")
      );
    } else {
      const ta = document.createElement("textarea");
      ta.value = txt;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        document.execCommand("copy");
        showToast(isHi ? "स्टेप्स कॉपी हो गए — WhatsApp पर भेजें" : "Steps copied — share them on WhatsApp");
      } catch {
        showToast(isHi ? "कॉपी नहीं हुआ" : "Copy failed");
      }
      document.body.removeChild(ta);
    }
  };

  // ================= MADAD SMS =================
  const [madadContacts, setMadadContacts] = useState(() => {
    try {
      const saved = localStorage.getItem("suraksha_madad_contacts");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [madadName, setMadadName] = useState("");
  const [madadPhone, setMadadPhone] = useState("");
  const [madadStatus, setMadadStatus] = useState("");
  const [madadSending, setMadadSending] = useState(false);

  const [madadLocation, setMadadLocation] = useState(() => {
    try {
      const saved = localStorage.getItem("suraksha_madad_location");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [madadLandmark, setMadadLandmark] = useState(() => {
    try {
      return localStorage.getItem("suraksha_madad_landmark") || "";
    } catch {
      return "";
    }
  });

  const handleSetMadadLocation = (coords) => {
    setMadadLocation(coords);
    try {
      localStorage.setItem("suraksha_madad_location", JSON.stringify(coords));
    } catch {
      /* ignore */
    }
  };

  const handleSetMadadLandmark = (val) => {
    setMadadLandmark(val);
    try {
      localStorage.setItem("suraksha_madad_landmark", val);
    } catch {
      /* ignore */
    }
  };

  const cleanPhone = (p) => (p || "").replace(/[^\d+]/g, "");
  const isValidPhone = (p) => {
    const d = p.replace(/\D/g, "");
    return d.length >= 10 && d.length <= 13;
  };

  const handleAddMadadContact = (e) => {
    e.preventDefault();
    const name = madadName.trim();
    const raw = madadPhone.trim();
    const phone = cleanPhone(raw);

    if (!name) {
      showToast(isHi ? "पहले नाम लिखें — जैसे माँ, भैया" : "Add a name first — e.g. Maa, Bhaiya");
      return;
    }
    if (!isValidPhone(phone)) {
      showToast(isHi ? "सही 10-अंकों का मोबाइल नंबर डालें" : "Enter a valid 10-digit mobile number");
      return;
    }
    if (madadContacts.some((c) => c.phone === phone)) {
      showToast(isHi ? "यह नंबर पहले से सेव है" : "This number is already saved");
      return;
    }

    const updated = [...madadContacts, { name, phone }];
    setMadadContacts(updated);
    try {
      localStorage.setItem("suraksha_madad_contacts", JSON.stringify(updated));
    } catch {
      /* ignore */
    }

    setMadadName("");
    setMadadPhone("");
    showToast(isHi ? `नंबर सेव हो गया: ${name}` : `Number saved: ${name}`);
    setMadadStatus(
      isHi
        ? `${name} का नंबर सेव है। अब इमरजेंसी में नीचे “मदद SMS भेजो” दबाएँ।`
        : `${name} saved. In an emergency, tap “Send Madad SMS” below.`
    );
  };

  const handleRemoveMadadContact = (idx) => {
    const updated = madadContacts.filter((_, i) => i !== idx);
    setMadadContacts(updated);
    try {
      localStorage.setItem("suraksha_madad_contacts", JSON.stringify(updated));
    } catch {
      /* ignore */
    }
    showToast(isHi ? "नंबर हटा दिया गया" : "Number removed");
  };

  const formatWhatsAppPhone = (phone) => {
    const digits = (phone || "").replace(/\D/g, "");
    if (digits.length === 10) return `91${digits}`;
    return digits;
  };

  const handleSendWhatsApp = (targetContact = null) => {
    const recipient = targetContact || madadContacts[0] || null;
    const lat = madadLocation?.lat != null ? madadLocation.lat.toFixed(6) : null;
    const lng = madadLocation?.lng != null ? madadLocation.lng.toFixed(6) : null;

    let msg = "MADAD CHAHIYE — EMERGENCY\nMain yahan hoon, please help!";
    if (lat !== null && lng !== null) {
      msg += `\nLive Location: https://maps.google.com/?q=${lat},${lng}`;
    } else {
      msg += "\nLocation link: Please call me right now to check where I am.";
    }
    if (madadLandmark && madadLandmark.trim()) {
      msg += `\nLandmark: ${madadLandmark.trim()}`;
    }
    msg += "\n— Suraksha Madad";

    const waPhone = recipient ? formatWhatsAppPhone(recipient.phone) : "";
    const waUrl = waPhone
      ? `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;

    setMadadStatus(
      recipient
        ? isHi
          ? `${recipient.name} के लिए WhatsApp खुल रहा है — लोकेशन के साथ मैसेज तैयार है, बस Send दबाएँ।`
          : `Opening WhatsApp for ${recipient.name} — your location message is ready, just tap Send.`
        : isHi
        ? "WhatsApp खुल रहा है — किसी भी कॉन्टैक्ट को चुनकर लोकेशन के साथ मैसेज भेजें।"
        : "Opening WhatsApp — pick a contact or group to send your live location message."
    );

    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const handleSendMadadSMS = () => {
    if (!madadContacts.length) {
      showToast(isHi ? "पहले परिवार का नंबर सेव करें" : "Save a family number first");
      setMadadStatus(
        isHi
          ? "पहले ऊपर परिवार / दोस्त का नंबर सेव करें, फिर मदद SMS भेजें।"
          : "Save a family / friend number above first, then send Madad SMS."
      );
      const madadEl = document.getElementById("madad");
      if (madadEl) madadEl.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    setMadadSending(true);
    setMadadStatus(
      isHi
        ? "आपकी GPS लोकेशन ली जा रही है… Allow करें अगर फोन पूछे। लोकेशन मिले या न मिले, SMS रेडी हो जाएगा।"
        : "Getting your GPS location… Allow it if your phone asks. The SMS will be ready either way."
    );

    const finishSMS = (lat, lng) => {
      setMadadSending(false);
      const numbers = madadContacts.map((c) => c.phone).join(",");
      let msg = "Madad chahiye, main yahan hoon";
      if (lat !== null && lng !== null) {
        msg += `\nMeri location: https://maps.google.com/?q=${lat},${lng}`;
      } else {
        msg += "\n(Meri location nahi mil payi — please mujhe call karke poochhein main kahan hoon)";
      }
      if (madadLandmark && madadLandmark.trim()) {
        msg += `\nLandmark: ${madadLandmark.trim()}`;
      }
      msg += "\n— Suraksha Madad SMS";

      const href = `sms:${numbers}?&body=${encodeURIComponent(msg)}`;
      setMadadStatus(
        isHi
          ? "SMS app खुल रहा है — मैसेज रेडी है, बस Send दबाएँ।"
          : "Your SMS app is opening — the message is ready, just tap Send."
      );

      const a = document.createElement("a");
      a.href = href;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        if (a.parentNode) document.body.removeChild(a);
      }, 600);
    };

    if (madadLocation && madadLocation.lat != null && madadLocation.lng != null) {
      finishSMS(madadLocation.lat.toFixed(6), madadLocation.lng.toFixed(6));
      return;
    }

    if (!navigator.geolocation || !window.isSecureContext) {
      finishSMS(null, null);
      return;
    }

    const timer = setTimeout(() => {
      finishSMS(null, null);
    }, 8500);

    try {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          clearTimeout(timer);
          finishSMS(pos.coords.latitude.toFixed(6), pos.coords.longitude.toFixed(6));
        },
        () => {
          clearTimeout(timer);
          finishSMS(null, null);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
      );
    } catch {
      clearTimeout(timer);
      finishSMS(null, null);
    }
  };

  // Filtered guides by category pill & search query
  const filteredGuides = DIRECTORY_GUIDES.filter((g) => {
    const allowedCats = GUIDE_CAT_GROUPS[activeGuideCat];
    if (allowedCats && !allowedCats.includes(g.cat)) return false;

    if (!searchGuideQuery.trim()) return true;
    const q = searchGuideQuery.toLowerCase();
    return (
      g.en.toLowerCase().includes(q) ||
      g.hi.toLowerCase().includes(q) ||
      g.enD.toLowerCase().includes(q) ||
      g.hiD.toLowerCase().includes(q) ||
      g.kw.some((k) => k.toLowerCase().includes(q))
    );
  });

  const visibleDirectoryGuides =
    activeGuideCat === "all" && !searchGuideQuery.trim()
      ? filteredGuides.slice(0, 6)
      : filteredGuides;

  const activeGuideObj = DIRECTORY_GUIDES.find((g) => g.id === currentGuideId) || null;
  const activeAskObj = ALL_ASK_PROTOCOLS.find((g) => g.id === currentAskId) || null;
  const activeTestiObj = TESTIMONIALS[activeTestimonial] || TESTIMONIALS[0];

  return (
    <main id="top">
      {/* ================= DARK CURVED HERO BAND ================= */}
      <section className="hero-dark-band">
        <div className="wrap hero-grid">
          <div className="hero-left">
            <span className="hero-badge">
              <ShieldPulseIcon size={14} />
              <span>{copy.eyebrow || "ON-DEVICE FIRST-AID AI • INDIA"}</span>
            </span>

            <h1>
              {isHi ? (
                <>
                  तुरंत फ़र्स्ट-एड मदद जो{" "}
                  <span className="hero-lime-accent">जान बचाए।</span>
                </>
              ) : (
                <>
                  Instant First-Aid Guidance{" "}
                  <span className="hero-lime-accent">That Saves Lives.</span>
                </>
              )}
            </h1>

            <p className="hero-lead">
              {copy.lead ||
                "Suraksha — offline-first medical care companion for India. Ask in Hindi, Hinglish, or English to get verified emergency steps, medicine guidance, and local doctor calling without internet."}
            </p>

            <div className="hero-ctas">
              <a href="#ask" className="cta-lime">
                <span>{isHi ? "सुरक्षा से पूछें" : "Ask Suraksha"}</span>
                <ArrowRightIcon size={16} />
              </a>
              <a href="#guides" className="cta-outline-dark">
                <span>{isHi ? "15 आपात गाइड देखें" : "Browse 15 Guides"}</span>
              </a>
              <button
                type="button"
                className="cta-play-circle"
                onClick={handleHeroVoiceOverview}
                aria-label={isHi ? "परिचय सुनें" : "Listen to Suraksha overview"}
                title={isHi ? "परिचय सुनें" : "Listen to audio overview"}
              >
                {isSpeaking ? <StopSquareIcon size={15} /> : <PlayIcon size={16} />}
              </button>
            </div>

            <div className="hero-micro-stats">
              <div className="hero-micro-stat">
                <b>15 + 30</b>
                <span>{isHi ? "सत्यापित प्रोटोकॉल और दवाइयाँ" : "Guides & Medicine Profiles"}</span>
              </div>
              <div className="hero-micro-stat">
                <b>0 KB</b>
                <span>{isHi ? "ऑफ़लाइन चलने के लिए डेटा" : "Internet Required Offline"}</span>
              </div>
              <div className="hero-micro-stat">
                <b>{isHi ? "हिंदी + EN" : "Hindi + English"}</b>
                <span>{isHi ? "बोलकर और पढ़कर मदद" : "Voice & Text Triage"}</span>
              </div>
            </div>
          </div>

          {/* Right Circular Editorial Photo Frame (Matches Reference UI) */}
          <div className="hero-photo-stage">
            <div className="hero-circle-frame">
              <img
                src={heroCareImg}
                alt={
                  isHi
                    ? "डॉक्टर और आशा कार्यकर्ता क्लिनिक में टैबलेट पर जांच करते हुए"
                    : "Doctor and community ASHA health worker reviewing emergency care protocol together"
                }
              />
            </div>

            <div className="hero-floating-pill">
              <span className="hero-floating-ic" aria-hidden="true">
                <StethoscopeIcon size={18} />
              </span>
              <div>
                <strong>{isHi ? "गाँव और घर के लिए तैयार" : "Verified First-Response"}</strong>
                <span>{isHi ? "आशा कॉल और 1-टैप SMS" : "ASHA Call & 112 Ready"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Curved Wave Transition into White */}
        <div className="hero-wave-bottom" aria-hidden="true">
          <svg viewBox="0 0 1440 54" preserveAspectRatio="none">
            <path d="M0,18 Q720,64 1440,18 L1440,54 L0,54 Z" fill="#FFFFFF" />
          </svg>
        </div>
      </section>

      {/* ================= ELEVATED ASK SURAKSHA INTERACTIVE CONSOLE ================= */}
      <section className="ask-dock-section" id="ask">
        <div className="wrap">
          <div className="askcard">
            <div className="askhead">
              <span className="t">
                <span className="shield" aria-hidden="true">
                  <MedicalCrossIcon size={17} />
                </span>
                <span>{copy.askTitle || "Ask Suraksha"}</span>
              </span>
              <span className="pill-status">
                <span className="status-dot" aria-hidden="true"></span>
                <span>{copy.ondevice || "ON-DEVICE • OFFLINE"}</span>
              </span>
            </div>

            <form className="askrow" id="askForm" onSubmit={handleAskSubmit}>
              <input
                id="askInput"
                type="text"
                autoComplete="off"
                value={askInput}
                onChange={(e) => {
                  setAskInput(e.target.value);
                  if (voiceStatus && voiceStatus.type !== "listening") {
                    setVoiceStatus(null);
                  }
                }}
                placeholder={
                  isHi
                    ? "क्या हुआ? (जैसे बुखार, जल गया, साँप, सिरदर्द)"
                    : "Kya hua? Describe symptoms or ask for medicine (e.g. fever, burn, snake bite)"
                }
              />
              <button
                className={`micbtn ${isListening ? "listening" : ""}`}
                type="button"
                id="micBtn"
                onClick={handleVoiceAsk}
                aria-label={isListening ? (isHi ? "सुनना बंद करें" : "Stop listening") : (isHi ? "बोलकर पूछें" : "Speak your emergency")}
                aria-pressed={isListening}
                title={isListening ? (isHi ? "रोकने के लिए दबाएँ" : "Tap to stop") : (isHi ? "बोलकर पूछें" : "Speak your emergency")}
              >
                {isListening ? <StopSquareIcon size={16} /> : <MicIcon size={18} />}
              </button>
              <button className="askbtn" type="submit">
                {copy.askBtn || "Ask"}
              </button>
            </form>

            {voiceStatus && (
              <div className={`voice-status ${voiceStatus.type}`} role="status" aria-live="polite">
                <div className="voice-status-top">
                  <span>{voiceStatus.text}</span>
                  {voiceStatus.type !== "listening" && (
                    <button
                      type="button"
                      className="voice-status-close"
                      onClick={() => setVoiceStatus(null)}
                      aria-label={isHi ? "बंद करें" : "Dismiss"}
                    >
                      <CloseIcon size={14} />
                    </button>
                  )}
                </div>

                {isOnline && localSpeechState === "downloadable" && voiceStatus.type !== "listening" && (
                  <div className="voice-offline-tray">
                    <button
                      type="button"
                      className="voice-install-btn"
                      onClick={handleInstallOfflineVoice}
                    >
                      <DownloadIcon size={14} />
                      <span>{isHi ? "ऑफ़लाइन वॉइस पैक डाउनलोड करें" : "Enable Offline Voice Pack"}</span>
                    </button>
                  </div>
                )}

                {voiceStatus.showOfflineTray && (
                  <div className="voice-offline-tray">
                    <div className="voice-offline-chips">
                      {[
                        { id: "dog-bite", en: "Dog Bite", hi: "कुत्ते का काटना" },
                        { id: "fever", en: "Fever", hi: "बुखार" },
                        { id: "headache", en: "Headache", hi: "सिर दर्द" },
                        { id: "stomach-pain", en: "Stomach Pain", hi: "पेट दर्द" },
                        { id: "heart", en: "Chest Pain", hi: "सीने में दर्द" },
                        { id: "fainting", en: "Fainting", hi: "चक्कर / बेहोशी" },
                        { id: "nosebleed", en: "Nosebleed", hi: "नकसीर" },
                        { id: "insect-sting", en: "Sting / Bite", hi: "डंक" }
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className="voice-quick-chip"
                          onClick={() => {
                            setAskInput(isHi ? item.hi : item.en);
                            setVoiceStatus(null);
                            handleQuickAsk(item.id);
                          }}
                        >
                          <PlusIcon size={13} />
                          <span>{isHi ? item.hi : item.en}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quick Emergency Chips */}
            <div className="chips" id="chips">
              {["snake", "burns", "choking", "cpr", "heat", "bleeding"].map((id) => {
                const g = GUIDES.find((x) => x.id === id);
                if (!g) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    className="chip"
                    onClick={() => handleQuickAsk(id)}
                  >
                    {getGuideTitle(g)}
                  </button>
                );
              })}
            </div>

            {/* Recent Checks */}
            <div className="recent" id="recent">
              <div className="lbl" id="recentLbl">
                {isHi ? "हाल की जाँचें" : "Recent Checks"}
              </div>
              <div className="chips" id="recentChips" style={{ marginTop: 0 }}>
                {recentList.length > 0 ? (
                  recentList.map((rid) => {
                    const g = ALL_ASK_PROTOCOLS.find((x) => x.id === rid);
                    if (!g) return null;
                    return (
                      <button
                        key={rid}
                        type="button"
                        className="chip"
                        onClick={() => handleQuickAsk(rid)}
                      >
                        <RefreshIcon size={13} />
                        <span>{getGuideTitle(g)}</span>
                      </button>
                    );
                  })
                ) : (
                  <span className="none" id="recentNone">
                    {isHi
                      ? "अभी कोई जाँच नहीं हुई — ऊपर पूछें और आपकी गाइड यहाँ दिखेंगी।"
                      : "No checks yet — ask above and your recent guides will appear here for one-tap reopening."}
                  </span>
                )}
              </div>
            </div>

            {/* Active Result Box */}
            {activeAskObj ? (
              <div className="result flash" id="result">
                <span className={`sev ${activeAskObj.sev === "high" ? "high" : "med"}`}>
                  <AlertTriangleIcon size={13} />
                  <span>
                    {activeAskObj.sev === "high"
                      ? isHi
                        ? "गंभीर — 112 बुलाएँ"
                        : "Serious — Call 112"
                      : isHi
                      ? "मध्यम गंभीरता"
                      : "Moderate Priority"}
                  </span>
                </span>
                <h3>{getGuideTitle(activeAskObj)}</h3>
                <p style={{ color: "var(--ink-body)", margin: "4px 0 0" }}>
                  {getGuideDesc(activeAskObj)}
                </p>

                {(() => {
                  const medProf = getMedicineProfile(activeAskObj, isHi);
                  if (!medProf) return null;
                  return (
                    <div className="medbox">
                      <div className="medbox-row">
                        <PillIcon size={17} className="medbox-ic" />
                        <div>
                          <b>{isHi ? "सही दवाई / उपचार: " : "Recommended Medicine / Treatment: "}</b>
                          {medProf.medicine}
                        </div>
                      </div>
                      <div className="medbox-meta">
                        <div className="medbox-row">
                          <AlertTriangleIcon size={16} className="medbox-ic warn" />
                          <div>
                            <b>{isHi ? "साइड इफेक्ट्स: " : "Side Effects: "}</b>
                            {medProf.sideEffects}
                          </div>
                        </div>
                        <div className="medbox-row">
                          <ClockIcon size={16} className="medbox-ic" />
                          <div>
                            <b>{isHi ? "असर और ठीक होने का समय: " : "Onset & Recovery: "}</b>
                            {medProf.onset}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <ol className="steps">
                  {getGuideSteps(activeAskObj).map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>

                <div className="donts">
                  <b>{isHi ? "क्या न करें: " : "Do NOT: "}</b>
                  {getGuideDont(activeAskObj)}
                </div>

                <div className="result-actions">
                  <a className="btn red" href="tel:112">
                    <PhoneCallIcon size={15} />
                    <span>{isHi ? "112 बुलाएँ" : "Call 112"}</span>
                  </a>
                  {primaryAshaContact && (
                    <a
                      className="btn asha-quick-btn"
                      href={`tel:${primaryAshaContact.phone}`}
                    >
                      <StethoscopeIcon size={15} />
                      <span>
                        {copy.ashaQuickCallPrefix || "Call ASHA / Doctor"} ({primaryAshaContact.name})
                      </span>
                    </a>
                  )}
                  <button
                    type="button"
                    className="btn solid"
                    onClick={() => handleSpeakSteps(activeAskObj)}
                  >
                    <VolumeIcon size={15} />
                    <span>
                      {isSpeaking ? (isHi ? "रोकें" : "Stop listening") : (isHi ? "स्टेप्स सुनें" : "Listen to steps")}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => handleCopySteps(activeAskObj)}
                  >
                    <CopyIcon size={15} />
                    <span>{isHi ? "स्टेप्स कॉपी करें" : "Copy steps"}</span>
                  </button>
                  <button
                    type="button"
                    className="btn lime-outline"
                    onClick={() =>
                      handleAskAI(
                        `${getGuideTitle(activeAskObj)} — recommended medicine, side effects, onset time, and what to do / not do after`
                      )
                    }
                    disabled={aiLoading}
                  >
                    <CpuSparkIcon size={15} />
                    <span>
                      {aiLoading
                        ? isHi
                          ? "AI सोच रहा है..."
                          : "Asking AI..."
                        : isHi
                        ? "विस्तृत AI सहायता"
                        : "Ask AI for detailed help"}
                    </span>
                  </button>
                </div>

                {aiResponse && (
                  <div className="ai-response-box">
                    <div className="ai-response-header">
                      <span className="ai-response-title">Suraksha AI Guidance</span>
                      <span className={aiResponse.badgeClass}>{aiResponse.badgeText}</span>
                    </div>
                    <p className="ai-response-text" style={{ whiteSpace: "pre-wrap" }}>
                      {aiResponse.text}
                    </p>
                  </div>
                )}
              </div>
            ) : noMatchQuery ? (
              <div className="result flash" id="result">
                <h3>
                  {aiLoading
                    ? isHi
                      ? "सुरक्षा AI से जवाब लाया जा रहा है..."
                      : "Asking Suraksha AI..."
                    : aiResponse
                    ? isHi
                      ? `AI सहायता: "${noMatchQuery}"`
                      : `AI Guidance for "${noMatchQuery}"`
                    : isHi
                    ? "सुनिश्चित नहीं — सुरक्षित रहें"
                    : "Not sure — play it safe"}
                </h3>
                {!aiResponse && !aiLoading && (
                  <p style={{ color: "var(--muted)" }}>
                    {isHi
                      ? "मैं इसे किसी गाइड से नहीं मिला पाया। अगर व्यक्ति गंभीर हालत में है, तुरंत 112 बुलाएँ या नीचे AI से विस्तृत मदद लें।"
                      : "I could not match that to a standard offline guide. If the person is serious, call 112 now or ask our Hybrid AI for guidance."}
                  </p>
                )}

                {aiLoading && (
                  <p style={{ color: "var(--muted)", margin: "8px 0" }}>
                    {isHi
                      ? "ऑन-डिवाइस / क्लाउड AI से स्टेप-दर-स्टेप मदद तैयार की जा रही है…"
                      : "Generating step-by-step first-aid guidance…"}
                  </p>
                )}

                <div className="result-actions">
                  <a className="btn red" href="tel:112">
                    <PhoneCallIcon size={15} />
                    <span>{isHi ? "112 बुलाएँ" : "Call 112"}</span>
                  </a>
                  {primaryAshaContact && (
                    <a
                      className="btn asha-quick-btn"
                      href={`tel:${primaryAshaContact.phone}`}
                    >
                      <StethoscopeIcon size={15} />
                      <span>
                        {copy.ashaQuickCallPrefix || "Call ASHA / Doctor"} ({primaryAshaContact.name})
                      </span>
                    </a>
                  )}
                  <a className="btn" href="#guides">
                    {isHi ? "सभी गाइड देखें" : "See all guides"}
                  </a>
                  <button
                    type="button"
                    className="btn lime-outline"
                    onClick={() => handleAskAI(noMatchQuery)}
                    disabled={aiLoading}
                  >
                    <CpuSparkIcon size={15} />
                    <span>
                      {aiLoading
                        ? isHi
                          ? "सोच रहा है..."
                          : "Thinking..."
                        : aiResponse
                        ? isHi
                          ? "फिर से पूछें"
                          : "Ask AI again"
                        : isHi
                        ? "AI से पूछें"
                        : "Ask AI for detailed help"}
                    </span>
                  </button>
                </div>

                {aiLoading && !aiResponse && (
                  <div className="ai-response-box">
                    <p className="ai-response-text">
                      {isHi ? "सुरक्षा AI मार्गदर्शन तैयार कर रहा है…" : "Preparing Suraksha first-aid guidance…"}
                    </p>
                  </div>
                )}

                {aiResponse && (
                  <div className="ai-response-box">
                    <div className="ai-response-header">
                      <span className="ai-response-title">Suraksha AI Guidance</span>
                      <span className={aiResponse.badgeClass}>{aiResponse.badgeText}</span>
                    </div>
                    <p className="ai-response-text" style={{ whiteSpace: "pre-wrap" }}>
                      {aiResponse.text}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="result empty" id="result">
                <div className="empty-ic" aria-hidden="true">
                  <SearchIcon size={18} />
                </div>
                <div className="big">{copy.emptyT || "Type any emergency or pick a guide above"}</div>
                <div>{copy.emptyS || "Try typing burn, snake bite, khoon, साँप, or tap a quick chip above."}</div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= TRUSTED HEALTH ECOSYSTEM STRIP ================= */}
      <section className="trust-strip" data-reveal>
        <div className="wrap">
          <div className="trust-kicker">
            {isHi ? "राष्ट्रीय स्वास्थ्य सेवाओं और ऑन-डिवाइस AI के साथ" : "BUILT FOR INDIA'S EMERGENCY & COMMUNITY HEALTH NETWORK"}
          </div>
          <div className="trust-row">
            <span className="trust-item">
              <PhoneCallIcon size={18} />
              <span>112 National ERSS</span>
            </span>
            <span className="trust-item">
              <ShieldPulseIcon size={18} />
              <span>108 Ambulance</span>
            </span>
            <span className="trust-item">
              <StethoscopeIcon size={18} />
              <span>eSanjeevani OPD</span>
            </span>
            <span className="trust-item">
              <HeartPulseIcon size={18} />
              <span>ASHA Field Care</span>
            </span>
            <span className="trust-item">
              <CpuSparkIcon size={18} />
              <span>Hybrid On-Device AI</span>
            </span>
          </div>
        </div>
      </section>

      {/* ================= 3 CORE PILLAR CARDS (White / Lime / White) ================= */}
      <section className="pillars-section" data-reveal>
        <div className="wrap pillars-grid">
          <div className="pillar-card">
            <div>
              <div className="pillar-icon" aria-hidden="true">
                <MedicalCrossIcon size={22} />
              </div>
              <h3>{copy.r1t || "Works 24/7, Fully Offline"}</h3>
              <p>
                {copy.r1p ||
                  "No mobile signal in a village, highway, or basement? Suraksha answers in seconds because verified protocols live right on your device."}
              </p>
            </div>
            <a href="#guides" className="pillar-link">
              <span>{isHi ? "गाइड देखें" : "Explore 15 Protocols"}</span>
              <ArrowRightIcon size={15} />
            </a>
          </div>

          <div className="pillar-card featured-lime">
            <div>
              <div className="pillar-icon" aria-hidden="true">
                <PillIcon size={22} />
              </div>
              <h3>{isHi ? "सही दवाई और साइड इफेक्ट्स" : "Medicine, Onset & Safety"}</h3>
              <p>
                {isHi
                  ? "समस्या के अनुसार सही दवाई का नाम, असर शुरू होने का समय, साइड इफेक्ट और क्या न करें — सब कुछ एक जगह।"
                  : "Get tailored OTC/emergency medicine guidance, side-effect warnings, onset timelines, and spoken instructions hands-free."}
              </p>
            </div>
            <a href="#ask" className="pillar-link">
              <span>{isHi ? "AI से पूछें" : "Try Ask Suraksha"}</span>
              <ArrowRightIcon size={15} />
            </a>
          </div>

          <div className="pillar-card">
            <div>
              <div className="pillar-icon" aria-hidden="true">
                <MapPinIcon size={22} />
              </div>
              <h3>{isHi ? "मदद SMS और आशा कॉल" : "GPS SMS & ASHA Quick-Call"}</h3>
              <p>
                {isHi
                  ? "बिना इंटरनेट परिवार को सटीक लोकेशन SMS भेजें और गाँव की आशा कार्यकर्ता या डॉक्टर को 1-टैप में कॉल करें।"
                  : "Send offline emergency SMS alerts with your pinned Google Maps location or call your local village doctor in one tap."}
              </p>
            </div>
            <a href="#madad" className="pillar-link">
              <span>{isHi ? "संपर्क सेट करें" : "Setup Contacts"}</span>
              <ArrowRightIcon size={15} />
            </a>
          </div>
        </div>
      </section>

      {/* ================= SPLIT MEDIA SHOWCASE (Team Training + 15+ Badge) ================= */}
      <section className="split-band tinted" data-reveal>
        <div className="wrap split-grid">
          <div className="split-media">
            <div className="split-stat-badge">
              <b>15+</b>
              <span>{isHi ? "आपात प्रोटोकॉल तैयार" : "Verified Care Protocols"}</span>
            </div>
            <div className="split-photo-card">
              <img
                src={teamTrainingImg}
                alt={
                  isHi
                    ? "डॉक्टर और स्वास्थ्य कार्यकर्ता प्राथमिक उपचार मार्गदर्शिका देखते हुए"
                    : "Indian physicians and ASHA workers reviewing first-aid tablet guide together"
                }
              />
              <button
                type="button"
                className="split-play-btn"
                onClick={handleHeroVoiceOverview}
                aria-label={isHi ? "आवाज़ में परिचय सुनें" : "Play audio overview"}
              >
                {isSpeaking ? <StopSquareIcon size={18} /> : <PlayIcon size={20} />}
              </button>
            </div>
          </div>

          <div className="split-content">
            <span className="kicker">{isHi ? "सुरक्षा क्यों चुनें" : "WHY SURAKSHA"}</span>
            <h2>
              {isHi
                ? "सरल, भरोसेमंद मार्गदर्शन। जब हर सेकंड कीमती हो।"
                : "Practical Care. Clear Steps When Every Second Counts."}
            </h2>
            <p>
              {isHi
                ? "आपात स्थिति के पहले कुछ मिनटों के लिए डिज़ाइन किया गया — एम्बुलेंस या डॉक्टर के पहुँचने से पहले सही और सुरक्षित कदम उठाने में मदद करता है।"
                : "Designed specifically for the critical first minutes before an ambulance or clinician reaches you — combining medical accuracy with rural-first offline speed."}
            </p>

            <ul className="checklist">
              <li className="check-item">
                <span className="check-ic" aria-hidden="true"><CheckIcon size={14} /></span>
                <span>{isHi ? "हर समस्या के लिए सटीक दवाई व साइड इफेक्ट्स" : "Problem-Specific Medicines & Side-Effect Warnings"}</span>
              </li>
              <li className="check-item">
                <span className="check-ic" aria-hidden="true"><CheckIcon size={14} /></span>
                <span>{isHi ? "हिंदी व अंग्रेज़ी में आवाज़ के साथ मार्गदर्शन" : "Hands-Free Hindi & English Voice Read-Aloud"}</span>
              </li>
              <li className="check-item">
                <span className="check-ic" aria-hidden="true"><CheckIcon size={14} /></span>
                <span>{isHi ? "दवाई लेने के बाद क्या करें और क्या न करें" : "Clear After-Care Do's, Don'ts & 112 Triggers"}</span>
              </li>
              <li className="check-item">
                <span className="check-ic" aria-hidden="true"><CheckIcon size={14} /></span>
                <span>{isHi ? "शून्य डेटा या बिना नेटवर्क 100% ऑफ़लाइन" : "Zero Login, Zero Waiting & Full Airplane Mode Support"}</span>
              </li>
            </ul>

            <a href="#helplines" className="cta-lime">
              <span>{isHi ? "आशा / डॉक्टर जोड़ें" : "Save ASHA / Doctor Contact"}</span>
              <ArrowRightIcon size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* ================= DARK CURVED CORE TOOLKIT BAND ================= */}
      <section className="dark-band" id="how" data-reveal>
        <div className="wrap">
          <div className="sec-head">
            <span className="kicker on-dark">{isHi ? "आपातकालीन टूलकिट" : "EMERGENCY TOOLKIT"}</span>
            <h2>{copy.howH || "Everything You Need Under One Roof"}</h2>
            <p>
              {copy.howP ||
                "From instant AI symptom matching to GPS distress alerts and daily BP/Sugar records — built cleanly for zero-signal emergencies."}
            </p>
          </div>

          <div className="services-4-grid">
            <a href="#ask" className="srv-card">
              <div>
                <div className="srv-icon" aria-hidden="true">
                  <CpuSparkIcon size={22} />
                </div>
                <h3>{copy.st1t || "Voice & Hybrid AI Triage"}</h3>
                <p>
                  {copy.st1p ||
                    "Describe symptoms via voice or text in Hinglish or Hindi to get verified first-aid steps & medicines."}
                </p>
              </div>
              <span className="srv-arrow">
                <span>{isHi ? "खोलें" : "Open Ask AI"}</span>
                <ArrowRightIcon size={14} />
              </span>
            </a>

            <a href="#madad" className="srv-card">
              <div>
                <div className="srv-icon" aria-hidden="true">
                  <MessageSquareIcon size={22} />
                </div>
                <h3>{copy.nMadad || "Madad SOS SMS & Map"}</h3>
                <p>
                  {isHi
                    ? "मैप पर सटीक पिन सेट करके बिना इंटरनेट परिवार को GPS लोकेशन SMS भेजें।"
                    : "Pin exact GPS coordinates on the interactive map and send offline SOS SMS or WhatsApp alerts."}
                </p>
              </div>
              <span className="srv-arrow">
                <span>{isHi ? "लोकेशन पिन करें" : "Open Locator"}</span>
                <ArrowRightIcon size={14} />
              </span>
            </a>

            <a href="#vitals" className="srv-card">
              <div>
                <div className="srv-icon" aria-hidden="true">
                  <HeartPulseIcon size={22} />
                </div>
                <h3>{copy.nVitals || "BP & Sugar Chart"}</h3>
                <p>
                  {isHi
                    ? "रोज़ की बीपी-शुगर रीडिंग सेव करें और डॉक्टर को प्रिंट या व्हाट्सऐप रिपोर्ट दिखाएँ।"
                    : "Log daily blood pressure & glucose locally with automated warning flags and doctor-ready charts."}
                </p>
              </div>
              <span className="srv-arrow">
                <span>{isHi ? "रिकॉर्ड देखें" : "Track Vitals"}</span>
                <ArrowRightIcon size={14} />
              </span>
            </a>

            <a href="#helplines" className="srv-card">
              <div>
                <div className="srv-icon" aria-hidden="true">
                  <StethoscopeIcon size={22} />
                </div>
                <h3>{copy.ashaHeading || "ASHA & 112 Calling"}</h3>
                <p>
                  {isHi
                    ? "गाँव की आशा कार्यकर्ता, स्थानीय डॉक्टर और सभी राष्ट्रीय हेल्पलाइन पर 1-टैप कॉल।"
                    : "Save rural ASHA worker & family doctor numbers alongside instant 112, 108, and 1098 dialers."}
                </p>
              </div>
              <span className="srv-arrow">
                <span>{isHi ? "नंबर जोड़ें" : "Direct Dialers"}</span>
                <ArrowRightIcon size={14} />
              </span>
            </a>
          </div>

          <div className="dark-band-cta-wrap">
            <a href="#guides" className="cta-lime">
              <span>{isHi ? "सभी 15 गाइड देखें" : "Explore All 15 Protocols"}</span>
              <ArrowRightIcon size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* ================= FILTERABLE EMERGENCY GUIDES SHOWCASE (#guides) ================= */}
      <section className="guides-section" id="guides" data-reveal>
        <div className="wrap">
          <div className="sec-head">
            <span className="kicker">{isHi ? "ऑफ़लाइन प्रोटोकॉल" : "VERIFIED DIRECTORY"}</span>
            <h2>{copy.gH || "Emergency Guides"}</h2>
            <p>
              {copy.gP ||
                "Tap any condition for step-by-step first aid, tailored medicines, what NOT to do, and when to call 112."}
            </p>
          </div>

          {/* Filter Pills Bar Matching Reference UI */}
          <div className="filter-tabs" role="tablist" aria-label="Emergency guide categories">
            {[
              { id: "all", en: "All (15)", hi: "सभी (15)" },
              { id: "trauma", en: "Wounds, Burns & Bones", hi: "चोट, जलन और हड्डी" },
              { id: "critical", en: "Heart & Breathing", hi: "दिल और साँस" },
              { id: "hazards", en: "Heat, Shock & Poison", hi: "लू, करंट और ज़हर" }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeGuideCat === tab.id}
                className={`filter-tab ${activeGuideCat === tab.id ? "active" : ""}`}
                onClick={() => setActiveGuideCat(tab.id)}
              >
                {isHi ? tab.hi : tab.en}
              </button>
            ))}
          </div>

          <div className="toolbar">
            <SearchIcon size={18} className="toolbar-search-ic" />
            <input
              id="guideSearch"
              type="search"
              value={searchGuideQuery}
              onChange={(e) => setSearchGuideQuery(e.target.value)}
              placeholder={isHi ? "गाइड खोजें — जलना, साँप, दिल का दौरा…" : "Search guides — burn, snake bite, asthma…"}
            />
          </div>

          <div className="grid" id="guideGrid">
            {visibleDirectoryGuides.length > 0 ? (
              visibleDirectoryGuides.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className="gcard"
                  onClick={() => handleSelectGuide(g.id, true)}
                >
                  <div className="gcard-top">
                    <span className={`gicon ${g.sev === "high" ? "high" : ""}`} aria-hidden="true">
                      <MedicalCrossIcon size={20} />
                    </span>
                    <span className={`gcard-sev ${g.sev === "high" ? "high" : "med"}`}>
                      {g.sev === "high"
                        ? isHi
                          ? "गंभीर"
                          : "Critical"
                        : isHi
                        ? "मध्यम"
                        : "Moderate"}
                    </span>
                  </div>
                  <h3>{getGuideTitle(g)}</h3>
                  <p>{getGuideDesc(g)}</p>
                  <div className="meta">
                    <span>{isHi ? "स्टेप्स और दवाई देखें" : "View steps & medicine"}</span>
                    <ArrowRightIcon size={15} />
                  </div>
                </button>
              ))
            ) : (
              <p style={{ color: "var(--muted)", gridColumn: "1/-1", textAlign: "center" }}>
                {isHi ? "कोई गाइड नहीं मिली। कुछ और लिखकर देखें।" : "No guide matched. Try another word."}
              </p>
            )}
          </div>

          <div className="guides-more-wrap">
            <button
              type="button"
              className="guides-more-btn"
              onClick={() => {
                setModalGuideSearch("");
                setIsAllGuidesOpen(true);
              }}
            >
              <PlusIcon size={16} />
              <span>
                {isHi
                  ? `सभी ${DIRECTORY_GUIDES.length} गाइड देखें`
                  : `View All ${DIRECTORY_GUIDES.length} Guides`}
              </span>
            </button>
          </div>

          {/* Inline Expanded Guide Detail */}
          {activeGuideObj && (
            <div className="detail open" id="detail">
              <span className={`sev ${activeGuideObj.sev === "high" ? "high" : "med"}`}>
                <AlertTriangleIcon size={13} />
                <span>
                  {activeGuideObj.sev === "high"
                    ? isHi
                      ? "गंभीर — 112 बुलाएँ"
                      : "Serious — Call 112"
                    : isHi
                    ? "मध्यम गंभीरता"
                    : "Moderate Priority"}
                </span>
              </span>
              <h3>{getGuideTitle(activeGuideObj)}</h3>
              <p style={{ color: "var(--ink-body)", margin: "4px 0 0" }}>
                {getGuideDesc(activeGuideObj)}
              </p>
              {(() => {
                const medProf = getMedicineProfile(activeGuideObj, isHi);
                if (!medProf) return null;
                return (
                  <div className="medbox">
                    <div className="medbox-row">
                      <PillIcon size={17} className="medbox-ic" />
                      <div>
                        <b>{isHi ? "सही दवाई / उपचार: " : "Recommended Medicine / Treatment: "}</b>
                        {medProf.medicine}
                      </div>
                    </div>
                    <div className="medbox-meta">
                      <div className="medbox-row">
                        <AlertTriangleIcon size={16} className="medbox-ic warn" />
                        <div>
                          <b>{isHi ? "साइड इफेक्ट्स: " : "Side Effects: "}</b>
                          {medProf.sideEffects}
                        </div>
                      </div>
                      <div className="medbox-row">
                        <ClockIcon size={16} className="medbox-ic" />
                        <div>
                          <b>{isHi ? "असर और ठीक होने का समय: " : "Onset & Recovery: "}</b>
                          {medProf.onset}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
              <ol className="steps">
                {getGuideSteps(activeGuideObj).map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
              <div className="donts">
                <b>{isHi ? "क्या न करें: " : "Do NOT: "}</b>
                {getGuideDont(activeGuideObj)}
              </div>
              <div className="result-actions">
                <a className="btn red" href="tel:112">
                  <PhoneCallIcon size={15} />
                  <span>{isHi ? "112 बुलाएँ" : "Call 112"}</span>
                </a>
                {primaryAshaContact && (
                  <a
                    className="btn asha-quick-btn"
                    href={`tel:${primaryAshaContact.phone}`}
                  >
                    <StethoscopeIcon size={15} />
                    <span>
                      {copy.ashaQuickCallPrefix || "Call ASHA / Doctor"} ({primaryAshaContact.name})
                    </span>
                  </a>
                )}
                <button
                  type="button"
                  className="btn solid"
                  onClick={() => handleSpeakSteps(activeGuideObj)}
                >
                  <VolumeIcon size={15} />
                  <span>
                    {isSpeaking ? (isHi ? "रोकें" : "Stop listening") : (isHi ? "स्टेप्स सुनें" : "Listen to steps")}
                  </span>
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => handleCopySteps(activeGuideObj)}
                >
                  <CopyIcon size={15} />
                  <span>{isHi ? "स्टेप्स कॉपी करें" : "Copy steps"}</span>
                </button>
                <button
                  type="button"
                  className="btn lime-outline"
                  onClick={() =>
                    handleAskAI(
                      `${getGuideTitle(activeGuideObj)} — recommended medicine, side effects, onset time, and what to do / not do after`
                    )
                  }
                  disabled={aiLoading}
                >
                  <CpuSparkIcon size={15} />
                  <span>
                    {aiLoading
                      ? isHi
                        ? "AI सोच रहा है..."
                        : "Asking AI..."
                      : isHi
                      ? "विस्तृत AI सहायता"
                      : "Ask AI for detailed help"}
                  </span>
                </button>
              </div>

              {aiResponse && (
                <div className="ai-response-box">
                  <div className="ai-response-header">
                    <span className="ai-response-title">Suraksha AI Guidance</span>
                    <span className={aiResponse.badgeClass}>{aiResponse.badgeText}</span>
                  </div>
                  <p className="ai-response-text" style={{ whiteSpace: "pre-wrap" }}>
                    {aiResponse.text}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ================= MADAD SMS & GPS TRACKER ================= */}
      <section className="madad-section" id="madad" data-reveal>
        <div className="wrap">
          <div className="sec-head">
            <span className="kicker">{isHi ? "ऑफ़लाइन इमरजेंसी अलर्ट" : "OFFLINE DISTRESS SYSTEM"}</span>
            <h2>{copy.madadH || "Madad SMS — One Tap Help"}</h2>
            <p>
              {copy.madadP ||
                "In an accident or emergency, one tap sends an SMS with your exact pinned location to your family — works completely offline."}
            </p>
          </div>

          <div className="madad-card">
            <div className="madad-top">
              <div className="madad-badge" aria-hidden="true">
                <MessageSquareIcon size={22} />
              </div>
              <div>
                <h3>{copy.madadCardT || "Save your family number"}</h3>
                <p>
                  {copy.madadCardP ||
                    "Save trusted family numbers once. During an emergency, tap Send Madad SMS below to launch a pre-filled GPS distress alert."}
                </p>
              </div>
            </div>

            <form className="madad-form" id="madadForm" onSubmit={handleAddMadadContact}>
              <input
                id="madadName"
                type="text"
                autoComplete="name"
                value={madadName}
                onChange={(e) => setMadadName(e.target.value)}
                placeholder={isHi ? "नाम — जैसे माँ, भैया" : "Name — e.g. Maa, Bhaiya"}
              />
              <input
                id="madadPhone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={madadPhone}
                onChange={(e) => setMadadPhone(e.target.value)}
                placeholder={isHi ? "मोबाइल नंबर — जैसे 98765 43210" : "Mobile number — e.g. 98765 43210"}
              />
              <button type="submit" className="madad-add" id="madadAddBtn">
                <PlusIcon size={16} />
                <span>{stripLeadingGlyph(copy.madadAdd) || "Save Number"}</span>
              </button>
            </form>

            {madadContacts.length === 0 ? (
              <div id="madadEmpty" className="madad-empty">
                {copy.madadEmpty ||
                  "No number saved yet. Save a family number above — that number will be used for Madad SMS."}
              </div>
            ) : (
              <div className="madad-list" id="madadList" aria-live="polite">
                {madadContacts.map((c, i) => (
                  <div key={i} className="madad-item">
                    <div>
                      <b>{c.name}</b>
                      <span>{c.phone}</span>
                    </div>
                    <div className="madad-item-actions">
                      <button
                        type="button"
                        className="madad-item-wa"
                        onClick={() => handleSendWhatsApp(c)}
                        aria-label={`Send WhatsApp to ${c.name}`}
                      >
                        <MessageSquareIcon size={14} />
                        <span>WhatsApp</span>
                      </button>
                      <button
                        type="button"
                        className="madad-remove"
                        onClick={() => handleRemoveMadadContact(i)}
                        aria-label="Remove number"
                      >
                        <CloseIcon size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <MadadLocationTracker
              isHi={isHi}
              location={madadLocation}
              setLocation={handleSetMadadLocation}
              landmark={madadLandmark}
              setLandmark={handleSetMadadLandmark}
              onToast={showToast}
            />

            <div className="madad-cta-row">
              <button
                type="button"
                className="madad-send"
                id="madadSendBtn"
                onClick={handleSendMadadSMS}
                disabled={madadSending}
              >
                <BeaconAlertIcon size={18} />
                <span>
                  {madadSending
                    ? isHi
                      ? "लोकेशन ले रहे हैं…"
                      : "Getting location…"
                    : copy.madadSend || "Send Madad SMS"}
                </span>
              </button>

              <button
                type="button"
                className="madad-wa"
                id="madadWaBtn"
                onClick={() => handleSendWhatsApp(null)}
              >
                <MessageSquareIcon size={18} />
                <span>
                  {isHi ? "WhatsApp पर लोकेशन भेजें" : "Send on WhatsApp"}
                </span>
              </button>
            </div>

            {madadStatus && (
              <div className="madad-status show" id="madadStatus" role="status">
                {madadStatus}
              </div>
            )}

            <p className="madad-note">
              {copy.madadNote ||
                "Message includes a Google Maps link + your saved backup landmark. Standard carrier SMS charges apply. In life-threatening danger, dial 112 first."}
            </p>
          </div>
        </div>
      </section>

      {/* ================= BP & SUGAR VITALS TRACKER ================= */}
      <VitalsTracker lang={lang} copy={copy} onToast={showToast} />

      {/* ================= DARK HELPLINES & VILLAGE ASHA / DOCTOR SHOWCASE ================= */}
      <section className="helplines-dark-band" id="helplines" data-reveal>
        <div className="wrap">
          <div className="sec-head">
            <span className="kicker on-dark">{isHi ? "सीधा संपर्क नेटवर्क" : "DIRECT CALL ACCESS"}</span>
            <h2>{copy.helpH || "India Emergency Helplines"}</h2>
            <p>{copy.helpP || "Tap any card to call instantly — free, 24x7 across India."}</p>
          </div>

          <AshaDoctorCard
            contacts={ashaContacts}
            copy={copy}
            onAddClick={handleOpenAddAsha}
            onEditClick={handleOpenEditAsha}
            onDeleteClick={handleDeleteAshaContact}
          />

          <div className="phones">
            <div className="phone">
              <div>
                <div className="num">112</div>
                <h3>{copy.p1t || "National Emergency"}</h3>
                <p>{copy.p1p || "Police, fire and ambulance — one unified emergency number across India."}</p>
              </div>
              <a className="btn red" href="tel:112">
                <PhoneCallIcon size={15} />
                <span>{isHi ? "112 पर कॉल करें" : "Call 112"}</span>
              </a>
            </div>

            <div className="phone">
              <div>
                <div className="num">108</div>
                <h3>{copy.p2t || "Ambulance"}</h3>
                <p>{copy.p2p || "Free government emergency ambulance service across states."}</p>
              </div>
              <a className="btn red" href="tel:108">
                <PhoneCallIcon size={15} />
                <span>{isHi ? "108 पर कॉल करें" : "Call 108"}</span>
              </a>
            </div>

            <div className="phone">
              <div>
                <div className="num">102</div>
                <h3>{copy.p3t || "Medical Transport"}</h3>
                <p>{copy.p3p || "Ambulance and maternity patient transport helpline."}</p>
              </div>
              <a className="btn solid" href="tel:102">
                <PhoneCallIcon size={15} />
                <span>{isHi ? "102 पर कॉल करें" : "Call 102"}</span>
              </a>
            </div>

            <div className="phone">
              <div>
                <div className="num">1091</div>
                <h3>{copy.p4t || "Women Helpline"}</h3>
                <p>{copy.p4p || "Dedicated support and rapid assistance for women in distress."}</p>
              </div>
              <a className="btn solid" href="tel:1091">
                <PhoneCallIcon size={15} />
                <span>{isHi ? "1091 पर कॉल करें" : "Call 1091"}</span>
              </a>
            </div>

            <div className="phone">
              <div>
                <div className="num">1098</div>
                <h3>{copy.p5t || "Child Helpline"}</h3>
                <p>{copy.p5p || "CHILDLINE — 24x7 emergency help for any child in need of protection."}</p>
              </div>
              <a className="btn solid" href="tel:1098">
                <PhoneCallIcon size={15} />
                <span>{isHi ? "1098 पर कॉल करें" : "Call 1098"}</span>
              </a>
            </div>

            <div className="phone">
              <div>
                <div className="num">1075</div>
                <h3>{copy.p6t || "Health Helpline"}</h3>
                <p>{copy.p6p || "National public health helpline for medical information and guidance."}</p>
              </div>
              <a className="btn solid" href="tel:1075">
                <PhoneCallIcon size={15} />
                <span>{isHi ? "1075 पर कॉल करें" : "Call 1075"}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ================= COMMUNITY FEEDBACK / TESTIMONIAL CAROUSEL ================= */}
      <section className="testimonials-band" data-reveal>
        <div className="wrap">
          <div className="sec-head" style={{ marginBottom: "24px" }}>
            <span className="kicker">{isHi ? "ज़मीनी अनुभव" : "COMMUNITY IMPACT"}</span>
            <h2>{isHi ? "परिवारों और स्वास्थ्यकर्मियों का भरोसा" : "Trusted by Responders & Families"}</h2>
          </div>

          <div className="testi-card">
            <span className="testi-quote-ic" aria-hidden="true">
              <QuoteMarkIcon size={30} />
            </span>
            <p className="testi-quote">
              {isHi ? activeTestiObj.hi : activeTestiObj.en}
            </p>
            <div className="testi-author">
              <div className="testi-avatar" aria-hidden="true">
                {activeTestiObj.initials}
              </div>
              <div>
                <b>{isHi ? activeTestiObj.nameHi : activeTestiObj.name}</b>
                <span>{isHi ? activeTestiObj.roleHi : activeTestiObj.role}</span>
              </div>
            </div>
          </div>

          <div className="testi-dots" role="tablist" aria-label="Testimonial slides">
            {TESTIMONIALS.map((t, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                className={`testi-dot ${activeTestimonial === idx ? "active" : ""}`}
                onClick={() => setActiveTestimonial(idx)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ================= SPLIT FAQ ACCORDION + DARK ESANJEEVANI CARD ================= */}
      <section className="faq-split-band" id="faq" data-reveal>
        <div className="wrap faq-split-grid">
          {/* Left Column: Clean Accordion FAQ */}
          <div>
            <div className="faq-col-head">
              <span className="kicker">{isHi ? "सामान्य प्रश्न" : "QUESTIONS & ANSWERS"}</span>
              <h2>{copy.faqH || "Frequently Asked Questions"}</h2>
            </div>

            <div className="faq-accordion-list">
              <details className="faq-item" open>
                <summary>
                  <span>{isHi ? (I18N.hi?.q1 || "क्या सुरक्षा सच में बिना इंटरनेट के काम करती है?") : "Does Suraksha really work without internet?"}</span>
                  <ChevronDownIcon size={17} className="faq-chevron" />
                </summary>
                <p>
                  {isHi
                    ? "हाँ। Ask बॉक्स, दवाई की जानकारी और सभी 15 मुख्य गाइड इसी डिवाइस पर चलते हैं — एयरप्लेन मोड में भी सब काम करता है। सिर्फ़ फ़ोन कॉल के लिए नेटवर्क चाहिए।"
                    : "Yes. Ask Suraksha, medicine profiles, Vitals logging, ASHA contacts, and all 15 guides run locally on your device — even in airplane mode."}
                </p>
              </details>

              <details className="faq-item">
                <summary>
                  <span>{isHi ? (I18N.hi?.q2 || "क्या मैं हिंदी या हिंग्लिश में पूछ सकता हूँ?") : "Can I speak or type in Hindi or Hinglish?"}</span>
                  <ChevronDownIcon size={17} className="faq-chevron" />
                </summary>
                <p>
                  {isHi
                    ? (I18N.hi?.a2 || "हाँ। “saap ne kaata”, “haath jal gaya” या देवनागरी हिंदी में लिखें या बोलें। EN / हिंदी बटन पूरा पेज हिंदी में बदल देता है।")
                    : "Yes. Type or speak “saap ne kaata”, “haath jal gaya”, or Hindi Devanagari. The EN / हिंदी toggle updates the entire manual seamlessly."}
                </p>
              </details>

              <details className="faq-item">
                <summary>
                  <span>{isHi ? (I18N.hi?.q3 || "क्या सुरक्षा डॉक्टर की जगह लेती है?") : "Does Suraksha replace a qualified doctor?"}</span>
                  <ChevronDownIcon size={17} className="faq-chevron" />
                </summary>
                <p>
                  {isHi
                    ? (I18N.hi?.a3 || "नहीं। सुरक्षा डॉक्टर या एम्बुलेंस आने से पहले शुरुआती मिनटों की फ़र्स्ट-एड मदद देती है। किसी भी गंभीर स्थिति में तुरंत 112 बुलाएँ।")
                    : "No. Suraksha guides you safely through the first critical minutes before a clinician reaches you. In serious emergencies, always dial 112 first."}
                </p>
              </details>

              <details className="faq-item">
                <summary>
                  <span>{isHi ? (I18N.hi?.q7 || "मदद SMS बिना इंटरनेट कैसे काम करता है?") : "How does Madad SMS work without data?"}</span>
                  <ChevronDownIcon size={17} className="faq-chevron" />
                </summary>
                <p>
                  {isHi
                    ? (I18N.hi?.a7 || "आपका फ़ोन SMS ऐप आपकी पिन की गई GPS लोकेशन और पते के साथ अपने आप खुल जाता है — सामान्य मोबाइल नेटवर्क पर बिना इंटरनेट डेटा के भी SMS जाता है।")
                    : "Your phone SMS app opens pre-filled with your pinned GPS map link and village/street landmark — standard SMS works over regular cellular network even with 0 MB internet."}
                </p>
              </details>
            </div>
          </div>

          {/* Right Column: Dark eSanjeevani Free Govt Doctor Card */}
          <div className="esanjeevani-dark-card" id="esanjeevani">
            <div className="esan-top-badges">
              <span className="esan-govt-badge">
                {copy.esanjeevaniBadge || "GOVT. OF INDIA • FREE OPD"}
              </span>
              <span className={`esan-status-pill ${isOnline ? "online" : "offline"}`}>
                <span className="esan-status-dot" aria-hidden="true"></span>
                <span>
                  {isOnline
                    ? copy.esanjeevaniOnline || "Online • Ready"
                    : copy.esanjeevaniOffline || "Offline • Needs Internet"}
                </span>
              </span>
            </div>

            <h3>{copy.esanjeevaniTitle || "Free Doctor — eSanjeevani"}</h3>
            <p>
              {copy.esanjeevaniDesc ||
                "Once internet returns, consult a verified Government of India physician on video call at zero cost and receive a digital e-prescription."}
            </p>

            <ul className="esan-checklist">
              <li>
                <span className="esan-check-ic" aria-hidden="true"><CheckIcon size={13} /></span>
                <span>{stripLeadingGlyph(copy.esanjeevaniPill1) || "100% Free Govt. OPD Consultation"}</span>
              </li>
              <li>
                <span className="esan-check-ic" aria-hidden="true"><CheckIcon size={13} /></span>
                <span>{stripLeadingGlyph(copy.esanjeevaniPill2) || "Official Digital e-Prescription"}</span>
              </li>
              <li>
                <span className="esan-check-ic" aria-hidden="true"><CheckIcon size={13} /></span>
                <span>{stripLeadingGlyph(copy.esanjeevaniPill3) || "Simple Mobile OTP Login"}</span>
              </li>
            </ul>

            <a
              className="esanjeevani-btn"
              href="https://esanjeevani.mohfw.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (typeof navigator !== "undefined" && !navigator.onLine) {
                  e.preventDefault();
                  showToast(
                    copy.esanjeevaniOfflineToast ||
                      "You are offline — eSanjeevani needs internet."
                  );
                }
              }}
            >
              <span>{stripLeadingGlyph(copy.esanjeevaniCta) || "Talk to a Doctor"}</span>
              <ArrowUpRightIcon size={16} />
            </a>
            <p className="esan-caption">
              <LockIcon size={12} style={{ verticalAlign: "middle", marginRight: "5px" }} />
              {copy.esanjeevaniCaption || "Official MoHFW portal • esanjeevani.mohfw.gov.in"}
            </p>
          </div>
        </div>
      </section>

      {/* ================= GREEN READINESS BANNER + METRICS STRIP ================= */}
      <section className="green-banner-section" data-reveal>
        <div className="wrap">
          <div className="green-cta-banner">
            <div className="green-banner-content">
              <h2>
                {isHi
                  ? "हर घर और गाँव के लिए हर वक्त तैयार मदद।"
                  : "Always Stay Prepared for Home & Community Care."}
              </h2>
              <p>
                {isHi
                  ? "अपने परिवार का नंबर मदद SMS में सेव करें और गाँव की आशा कार्यकर्ता या डॉक्टर को अभी जोड़ें ताकि आपात स्थिति में एक भी सेकंड बर्बाद न हो।"
                  : "Save your family contact in Madad SMS and store your village ASHA worker's number today so every second is covered offline."}
              </p>
              <div className="green-banner-actions">
                <a href="#helplines" className="btn-dark-pill">
                  <StethoscopeIcon size={15} />
                  <span>{isHi ? "आशा नंबर सेव करें" : "Save ASHA Contact"}</span>
                </a>
                <a href="#madad" className="btn-dark-pill" style={{ background: "#FFFFFF", color: "var(--obs)" }}>
                  <MapPinIcon size={15} />
                  <span>{isHi ? "लोकेशन पिन करें" : "Pin GPS Location"}</span>
                </a>
              </div>
            </div>

            <div className="green-banner-media">
              <img
                src={clinicBannerImg}
                alt={
                  isHi
                    ? "साफ़ और शांत प्राथमिक स्वास्थ्य केंद्र कक्ष"
                    : "Calm sunlit primary health care consultation lounge"
                }
              />
            </div>
          </div>
        </div>
      </section>

      <section className="metrics-strip" data-reveal>
        <div className="wrap metrics-4-grid">
          <div className="metric-item">
            <div className="metric-ic" aria-hidden="true"><MedicalCrossIcon size={20} /></div>
            <div>
              <b>15</b>
              <span>{isHi ? "मुख्य आपात गाइड" : "Core First-Aid Guides"}</span>
            </div>
          </div>
          <div className="metric-item">
            <div className="metric-ic" aria-hidden="true"><PillIcon size={20} /></div>
            <div>
              <b>30+</b>
              <span>{isHi ? "दवाई और लक्षण प्रोटोकॉल" : "Medicine Profiles"}</span>
            </div>
          </div>
          <div className="metric-item">
            <div className="metric-ic" aria-hidden="true"><CheckCircleIcon size={20} /></div>
            <div>
              <b>100%</b>
              <span>{isHi ? "ऑफ़लाइन और मुफ़्त" : "Offline & Free Access"}</span>
            </div>
          </div>
          <div className="metric-item">
            <div className="metric-ic" aria-hidden="true"><PhoneCallIcon size={20} /></div>
            <div>
              <b>24/7</b>
              <span>{isHi ? "112 और आशा डायल" : "ASHA & 112 Access"}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PHONE BOTTOM QUICK-ACCESS NAVIGATION BAR ================= */}
      <nav className="mobile-bottom-nav no-print" aria-label="Mobile Quick Emergency Bar">
        <a href="#ask" className="mbn-item">
          <CpuSparkIcon size={18} />
          <span>{isHi ? "पूछें" : "Ask AI"}</span>
        </a>
        <a href="#madad" className="mbn-item">
          <MessageSquareIcon size={18} />
          <span>{isHi ? "मदद SMS" : "Madad"}</span>
        </a>
        <a href="#guides" className="mbn-item">
          <MedicalCrossIcon size={18} />
          <span>{isHi ? "गाइड" : "Guides"}</span>
        </a>
        <a href="#vitals" className="mbn-item">
          <HeartPulseIcon size={18} />
          <span>{isHi ? "बीपी/शुगर" : "Vitals"}</span>
        </a>
        <a href="tel:112" className="mbn-item mbn-sos" aria-label="Call 112 emergency">
          <PhoneCallIcon size={18} />
          <span>112</span>
        </a>
      </nav>

      {/* ================= ALL EMERGENCY GUIDES MODAL ================= */}
      {isAllGuidesOpen && (
        <div
          className="about-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="allGuidesModalHeading"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAllGuidesOpen(false);
          }}
        >
          <div className="about-modal-sheet guides-modal-sheet">
            <button
              type="button"
              className="about-modal-close"
              onClick={() => setIsAllGuidesOpen(false)}
              aria-label={isHi ? "बंद करें" : "Close All Guides"}
            >
              <CloseIcon size={18} />
            </button>
            <div className="sec-head" style={{ marginBottom: "18px", paddingTop: "4px" }}>
              <h2 id="allGuidesModalHeading">
                {isHi
                  ? `सभी ${DIRECTORY_GUIDES.length} मुख्य आपात गाइड`
                  : `All ${DIRECTORY_GUIDES.length} Critical Emergency Guides`}
              </h2>
              <p>
                {copy.gP ||
                  "Tap any emergency for step-by-step first aid, medicines, what NOT to do, and when to call 112."}
              </p>
            </div>

            <div className="toolbar" style={{ marginBottom: "18px" }}>
              <SearchIcon size={18} className="toolbar-search-ic" />
              <input
                type="search"
                value={modalGuideSearch}
                onChange={(e) => setModalGuideSearch(e.target.value)}
                placeholder={isHi ? "गाइड खोजें — जलना, साँप, अस्थमा…" : "Search guides — burn, snake, asthma…"}
                autoFocus
              />
            </div>

            <div className="grid">
              {DIRECTORY_GUIDES.filter((g) => {
                if (!modalGuideSearch.trim()) return true;
                const q = modalGuideSearch.toLowerCase();
                return (
                  g.en.toLowerCase().includes(q) ||
                  g.hi.toLowerCase().includes(q) ||
                  g.enD.toLowerCase().includes(q) ||
                  g.hiD.toLowerCase().includes(q) ||
                  g.kw.some((k) => k.toLowerCase().includes(q))
                );
              }).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className="gcard"
                  onClick={() => {
                    setIsAllGuidesOpen(false);
                    handleSelectGuide(g.id, true);
                  }}
                >
                  <div className="gcard-top">
                    <span className={`gicon ${g.sev === "high" ? "high" : ""}`} aria-hidden="true">
                      <MedicalCrossIcon size={20} />
                    </span>
                    <span className={`gcard-sev ${g.sev === "high" ? "high" : "med"}`}>
                      {g.sev === "high"
                        ? isHi
                          ? "गंभीर"
                          : "Critical"
                        : isHi
                        ? "मध्यम"
                        : "Moderate"}
                    </span>
                  </div>
                  <h3>{getGuideTitle(g)}</h3>
                  <p>{getGuideDesc(g)}</p>
                  <div className="meta">
                    <span>{isHi ? "स्टेप्स देखें" : "View steps & medicine"}</span>
                    <ArrowRightIcon size={15} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= ABOUT & FAQ MODAL ================= */}
      {isAboutFaqOpen && (
        <div
          className="about-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="aboutFaqHeading"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseAboutFaq();
          }}
        >
          <div className="about-modal-sheet" id="about-faq">
            <button
              type="button"
              className="about-modal-close"
              onClick={onCloseAboutFaq}
              aria-label={isHi ? "बंद करें" : "Close About & FAQ"}
            >
              <CloseIcon size={18} />
            </button>
            <div className="faqwrap">
              <div className="sec-head" style={{ marginBottom: "18px", paddingTop: "4px" }}>
                <h2 id="aboutFaqHeading">{copy.faqH || "About & FAQ"}</h2>
                <p>{copy.aboutSub || "What Suraksha is, how it works offline, and answers to common questions."}</p>
              </div>
              <div className="about-card">
                <h3>{copy.aboutT || "About Suraksha"}</h3>
                <p>
                  {isHi
                    ? "सुरक्षा भारत के लिए एक ऑफ़लाइन-फ़र्स्ट फ़र्स्ट-एड फ़ील्ड मैनुअल है। यह 15 मुख्य आपात स्थितियों व दवाई जानकारी के लिए साफ़, क्रमवार मदद देता है — हिंदी और अंग्रेज़ी में — सीधे आपके डिवाइस पर, बिना इंटरनेट, बिना लॉगिन और बिना इंतज़ार। किसी भी गंभीर आपात स्थिति में पहले 112 बुलाएँ।"
                    : "Suraksha is an offline-first first-aid field manual for India. It gives clear, step-by-step guidance, tailored medicine details, GPS SOS SMS, and ASHA quick calling right on your device — with zero login and zero network dependency. Always dial 112 first in serious emergencies."}
                </p>
              </div>
              <details open>
                <summary>{isHi ? (I18N.hi?.q1 || "क्या सुरक्षा सच में बिना इंटरनेट के काम करती है?") : "Does Suraksha really work without internet?"}</summary>
                <p>
                  {isHi
                    ? "हाँ। Ask बॉक्स और सभी गाइड इसी डिवाइस पर चलते हैं — पेज लोड होने के बाद एयरप्लेन मोड में भी सब काम करता है।"
                    : "Yes. Ask Suraksha and all protocols run on-device — switch to airplane mode anytime and everything continues working."}
                </p>
              </details>
              <details>
                <summary>{isHi ? (I18N.hi?.q2 || "क्या मैं हिंदी या हिंग्लिश में पूछ सकता हूँ?") : "Can I ask in Hindi or Hinglish?"}</summary>
                <p>
                  {isHi
                    ? (I18N.hi?.a2 || "हाँ। “saap ne kaata”, “haath jal gaya” या हिंदी में लिखें या बोलें। ऊपर EN / हिंदी बटन से भाषा तुरंत बदलती है।")
                    : "Yes. Type or speak natural phrases in English, Hinglish, or Hindi Devanagari."}
                </p>
              </details>
              <details>
                <summary>{isHi ? (I18N.hi?.q3 || "क्या सुरक्षा डॉक्टर की जगह लेती है?") : "Does Suraksha replace a doctor?"}</summary>
                <p>
                  {isHi
                    ? (I18N.hi?.a3 || "नहीं। सुरक्षा मदद पहुँचने से पहले शुरुआती मिनटों की सुरक्षित देखभाल बताती है। गंभीर स्थिति में हमेशा पहले 112 बुलाएँ।")
                    : "No. Suraksha helps during the first minutes before medical professionals reach you. Always dial 112 or visit a hospital for serious illness or trauma."}
                </p>
              </details>
              <details>
                <summary>{isHi ? (I18N.hi?.q4 || "क्या मैं पढ़ने की बजाय स्टेप्स सुन सकता हूँ?") : "Can I hear the steps instead of reading them?"}</summary>
                <p>
                  {isHi
                    ? (I18N.hi?.a4 || "हाँ। किसी भी गाइड में 'स्टेप्स सुनें' दबाने पर आपका फ़ोन हिंदी या अंग्रेज़ी में स्टेप्स पढ़कर सुनाता है।")
                    : "Yes. Tap Listen to steps inside any active guide so your phone reads instructions aloud hands-free."}
                </p>
              </details>
              <details>
                <summary>{isHi ? (I18N.hi?.q6 || "112 पर कॉल करने पर क्या बोलना चाहिए?") : "What should I say when calling 112?"}</summary>
                <p>
                  {isHi
                    ? (I18N.hi?.a6 || "शांत रहकर बताएँ: (1) सटीक जगह और नज़दीकी पहचान, (2) क्या हुआ है, (3) कितने लोग घायल हैं, (4) आपका फ़ोन नंबर।")
                    : "Speak slowly: (1) exact location and nearby landmark, (2) what happened, (3) number of patients & their condition, (4) your contact number."}
                </p>
              </details>
            </div>
          </div>
        </div>
      )}

      {/* ================= ASHA / DOCTOR MODAL ================= */}
      <AshaDoctorModal
        isOpen={ashaModalOpen}
        editingContact={editingAshaContact}
        existingContacts={ashaContacts}
        copy={copy}
        onClose={handleCloseAshaModal}
        onSave={handleSaveAshaContact}
        onToast={showToast}
      />

      {/* ================= TOAST NOTIFICATION ================= */}
      <div className={`toast ${toastMsg ? "show" : ""}`} id="toast" role="status">
        {toastMsg}
      </div>
    </main>
  );
}
