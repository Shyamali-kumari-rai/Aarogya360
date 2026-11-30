<div align="center">

# 🚑 Aarogya360

### **Instant First-Aid Guidance That Saves Lives.**

*First-aid AI that talks like a friend. Ask in Hindi or English, get instant emergency steps, and share your live location with family in one tap.*

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-aarogya360-00C853?style=for-the-badge)](https://aarogya360-ochre.vercel.app)
[![Devpost](https://img.shields.io/badge/🏆_Devpost-BuildHybridAI_2026-FF6F00?style=for-the-badge)](https://devpost.com/software/aarogya360)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)
[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com)
[![YouTube Demo](https://img.shields.io/badge/▶_Watch_Demo-YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/77YxyjGyA1I)

</div>

---

## ✨ What is Aarogya360?

In an emergency, the **first few minutes can save a life** — but most people panic, have no internet, and don’t know what to do.

**Aarogya360 gives clear first-aid help instantly, in Hindi and English.**

| | |
|---|---|
| 🗣️ **Ask in Hindi / English** | Type or speak a symptom — get steps instantly |
| ⚡ **Instant answers** | Medicine, side effects, and what NOT to do |
| 📍 **Live location** | One tap to alert your family |
| 🩺 **Free doctor** | Govt. of India eSanjeevani consultation |

---

## 🚀 Features

| Feature | What it does |
|---|---|
| 🤖 **Ask AI** | Ask a symptom by text or voice — get instant first-aid steps, medicine, and side effects |
| 📖 **15 Emergency Guides** | Burns, Snake Bite, Choking, CPR, Heavy Bleeding, Fracture, Seizure, Asthma, Low Sugar, Poisoning, Eye Injury & more — with steps, *Do NOT* warnings, Listen aloud, and Copy |
| 📲 **Emergency SMS** | Save family numbers once, send your live Google Maps location by SMS or WhatsApp in one tap — 4 preset messages |
| ❤️ **BP & Sugar Record** | Track readings, see trends, share a Doctor-Ready summary |
| 👩‍⚕️ **eSanjeevani** | Free video consultation with a Government of India doctor |
| 📞 **Call 112** | One-tap emergency calling — 112, 108, 102, 1091, 1098, 1075 — plus any number you save |

---

## 🧠 How It Works — Hybrid AI

```
User asks a question
        ↓
  Firebase AI Logic → smart, instant answer
        ↓
  Gemini in the cloud → deeper answer, when online
        ↓
  Built-in guides → always available as a fallback
```

Built with **Firebase AI Logic** and **Hybrid Inference** — on-device + cloud, in one app.

---

## 🛠️ Tech Stack

<div align="center">

| Frontend | AI | Deployment |
|---|---|---|
| React + Vite | Firebase AI Logic | Vercel |
| Tailwind CSS | Gemini | GitHub |

</div>

---

## 📥 Clone the Repository

```bash
git clone https://github.com/Shyamali-kumari-rai/Aarogya360.git
cd Aarogya360
```

---

## ▶️ Run Locally

```bash
cd frontend/vite-project
npm install
npm run dev
```

Open 👉 **http://localhost:5173**

---

## 📁 Project Structure

```
Aarogya360/
├── LICENSE                              # MIT licence
├── README.md                            # Project overview
├── backend/                             # Express API server
└── frontend/
    └── vite-project/                    # React + Vite app
        ├── .gitignore                   # Ignored files
        ├── README.md                    # Vite template readme
        ├── eslint.config.js             # Linting rules
        ├── index.html                   # App entry HTML
        ├── package-lock.json            # Locked dependency versions
        ├── package.json                 # Dependencies & scripts
        ├── postcss.config.js            # PostCSS config
        ├── tailwind.config.js           # Tailwind theme config
        ├── vite.config.js               # Vite, HTTPS & proxy config
        ├── public/                      # Static files
        │   ├── favicon.svg              # Browser tab icon
        │   ├── icons.svg                # App icons
        │   ├── manifest.json            # PWA manifest
        │   └── sw.js                    # Service worker (offline cache)
        └── src/                         # App source code
            ├── App.css                  # App styles
            ├── App.jsx                  # Main app component
            ├── index.css                # Global styles
            ├── main.jsx                 # React entry point
            ├── assets/                  # Media & images
            │   ├── care-showcase.mp4    # Showcase video
            │   ├── hero.png             # Hero image
            │   ├── react.svg            # React logo
            │   ├── vite.svg             # Vite logo
            │   └── images/              # Image assets
            ├── components/              # UI components
            │   ├── AshaDoctorCard.jsx   # Doctor card
            │   ├── AshaDoctorModal.jsx  # Doctor popup
            │   ├── EmergencyButton.jsx  # Panic button
            │   ├── FirstAidCard.jsx     # Guide card
            │   ├── Footer.jsx           # Page footer
            │   ├── Icons.jsx            # Shared icons
            │   ├── LoadingSpinner.jsx   # Loading spinner
            │   ├── MadadLocationTracker.jsx  # Live location (Madad)
            │   ├── Navbar.jsx           # Top navigation
            │   └── VitalsTracker.jsx    # BP & Sugar tracker
            ├── context/                 # Shared app state
            │   ├── GuidesContext.jsx    # Guides data
            │   └── LanguageContext.jsx  # Hindi/English toggle
            ├── features/                # Feature modules
            │   └── index.js             # Feature exports
            ├── hooks/                   # Custom hooks
            │   └── useVoiceAssistant.js # Voice input/output
            ├── pages/                   # App pages
            │   └── Homes.jsx            # Home page
            ├── services/                # API & AI services
            │   ├── apiService.js        # Backend API client
            │   └── ai/                  # AI services (Firebase)
            └── utils/                   # Helper functions
                ├── ashaStorage.js       # Doctor local storage
                ├── askProtocols.js      # Ask-box triage logic
                ├── data.js              # 24 first-aid guides data
                ├── emergencyTemplates.js # Emergency message templates
                ├── vitalsHelpers.js     # BP/Sugar helpers
                └── voiceMatcher.js      # Voice command matching
```

---

## 👥 Team

| Name | Role |
|---|---|
| **Shyamali Kumari Rai** | Frontend Developer — React, Vite, Tailwind CSS — built the frontend, guides |
| **Shivang Ranjan** | Full-Stack Developer — Firebase setup, UI design, connecting Hybrid AI, and end-to-end testing |

---

<div align="center">

### 💚 Your Health, Our Priority.

**[🌐 Try Aarogya360 Live →](https://aarogya360-ochre.vercel.app)**

*MIT License — see [LICENSE](LICENSE)*

</div>
