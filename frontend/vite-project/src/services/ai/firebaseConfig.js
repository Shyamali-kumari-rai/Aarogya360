import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported as isAnalyticsSupported } from "firebase/analytics";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";

const env = typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {};

// Optional debug token for local development when App Check is enforced in Firebase Console
if (typeof self !== "undefined") {
  if (env.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN) {
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = env.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN;
  } else if (typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  }
}

// Firebase Web App configuration (supports .env overrides for fresh projects)
export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || "AIzaSyA21xkJMbQEOwhWtDdJejJDagb2q0CQKNo",
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "suraksha-first-aid.firebaseapp.com",
  projectId: env.VITE_FIREBASE_PROJECT_ID || "suraksha-first-aid",
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || "suraksha-first-aid.firebasestorage.app",
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || "627383890589",
  appId: env.VITE_FIREBASE_APP_ID || "1:627383890589:web:6c8140382d1eb41629da74",
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || "G-GN8KZJSSTT"
};

// Initialize Firebase
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Analytics safely in browser environments
export let analytics = null;
if (typeof window !== "undefined") {
  isAnalyticsSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {});
}

// Initialize App Check when a valid reCAPTCHA v3 site key is configured via .env
export let appCheck = null;
const recaptchaKey = env.VITE_RECAPTCHA_SITE_KEY || env.VITE_FIREBASE_RECAPTCHA_SITE_KEY;
if (typeof window !== "undefined" && recaptchaKey && recaptchaKey !== "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI") {
  try {
    appCheck = initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(recaptchaKey),
      isTokenAutoRefreshEnabled: true
    });
  } catch (err) {
    console.warn("Firebase App Check initialization error:", err);
  }
}

export default app;
