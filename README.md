# Aarogya360 — Offline First-Aid & Emergency Care AI

**Instant First-Aid Guidance That Saves Lives.**

Aarogya360 is a first-aid app with Hybrid AI. Ask in Hindi or English, get instant emergency steps, and share your live location with family in one tap.

**Live demo:** https://aarogya360-ochre.vercel.app

**Devpost:** https://devpost.com/software/aarogya360

## Features

- **Ask AI** — Ask a symptom by text or voice in Hindi or English, get instant first-aid steps, medicine, and side effects.
- **15 Emergency Guides** — Burns, Snake Bite, Choking, CPR, Heavy Bleeding, Fracture, Seizure, Asthma, Low Sugar, Poisoning, Eye Injury, and more, with steps, Do NOT warnings, Listen aloud, and Copy.
- **Emergency SMS** — Save family numbers once, then send your live Google Maps location by SMS or WhatsApp in one tap. Choose from 4 preset messages: General Emergency, Medical Emergency, Accident / Injury, and I Feel Unsafe.
- **BP & Sugar Record** — Track blood pressure and sugar readings, see trends, and share a Doctor-Ready summary.
- **eSanjeevani** — Free video consultation with a Government of India doctor.
- **Call 112** — One-tap emergency calling and India helplines (112, 108, 102, 1091, 1098, 1075). You can also call any number you save on the website.

## Tech Stack

- **Frontend:** React + Vite + Tailwind CSS
- **AI:** Firebase AI Logic with Hybrid Inference (Gemini)
- **Deployment:** Vercel

## How It Works

Aarogya360 uses Firebase AI Logic with Hybrid Inference. When you ask a question, it first tries Gemini Nano on-device for a fast answer. When the internet is available, it switches to Gemini in the cloud for a deeper answer. If the cloud is unavailable, it falls back to the on-device model and the built-in first-aid guides.

## Run Locally

```bash
cd frontend/vite-project
npm install
npm run dev
```

Open http://localhost:5173

Create a `frontend/vite-project/.env` file with your Firebase and Gemini keys (all prefixed with `VITE_`):

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_MEASUREMENT_ID=
VITE_GEMINI_API_KEY=
```

Never commit your `.env` file.

## Project Structure

```
Aarogya360/
├── backend/               # Express backend
├── frontend/vite-project/ # React + Vite frontend
└── LICENSE
```

## Team

- **Shyamali Kumari Rai** — Built Aarogya360 end-to-end: frontend, first-aid guides, Ask AI, Emergency SMS, BP & Sugar Record, eSanjeevani, Firebase AI Logic, Vercel deployment, and demo video.
- **Shivang Ranjan** — Teammate

## License

MIT License — see [LICENSE](LICENSE).
