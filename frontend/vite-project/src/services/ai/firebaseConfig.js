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

// Firebase Web App configuration (reads strictly from .env via import.meta.env)
export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  ...((env.VITE_MEASUREMENT_ID || env.VITE_FIREBASE_MEASUREMENT_ID)
    ? { measurementId: env.VITE_MEASUREMENT_ID || env.VITE_FIREBASE_MEASUREMENT_ID }
    : {})
};

// Initialize Firebase
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Analytics safely in browser environments
export let analytics = null;
if (typeof window !== "undefined" && firebaseConfig.measurementId) {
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
if (typeof window !== "undefined" && recaptchaKey) {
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
