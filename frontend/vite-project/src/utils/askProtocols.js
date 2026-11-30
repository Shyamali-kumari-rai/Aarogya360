import { GUIDES } from "./data.js";
import { classifyQueryIntent, hasHealthIntent } from "./voiceMatcher.js";

/**
 * Problem-specific structured medicine profiles:
 * - medicine: exact OTC/first-aid medicine for this specific condition (or hospital treatment if no home pill)
 * - sideEffects: common side effects + who must avoid
 * - onset: how fast it starts working + expected recovery timeline
 * - afterDos: what to do after taking the medicine
 * - afterDonts: what NOT to do after taking the medicine
 */
export const MEDICINE_PROFILES = {
  snake: {
    en: {
      medicine: "NO home pill or herbal paste — Anti-Snake Venom (ASV) injection at a hospital is the only treatment.",
      sideEffects: "Hospital ASV is given under medical supervision for allergic reactions.",
      onset: "ASV works immediately once started in hospital; delay beyond 1–2 hours is dangerous.",
      afterDos: ["Keep the bitten limb still and below heart level", "Reach the nearest hospital with ASV immediately"],
      afterDonts: ["Do NOT cut the wound, suck venom, or tie a tight tourniquet", "Do NOT give alcohol or painkillers like Aspirin"]
    },
    hi: {
      medicine: "घर पर कोई गोली या जड़ी-बूटी न दें — अस्पताल में एंटी-वेनम (ASV) इंजेक्शन ही एकमात्र इलाज है।",
      sideEffects: "अस्पताल में ASV डॉक्टर की निगरानी में दिया जाता है।",
      onset: "अस्पताल में इंजेक्शन लगते ही असर शुरू होता है; 1–2 घंटे से ज़्यादा देरी खतरनाक है।",
      afterDos: ["काटे हुए अंग को बिल्कुल स्थिर और दिल से नीचे रखें", "तुरंत नज़दीकी अस्पताल पहुँचें"],
      afterDonts: ["घाव को काटें नहीं, मुँह से न चूसें और कसी पट्टी न बाँधें", "शराब या Aspirin जैसी दवा न दें"]
    }
  },
  burns: {
    en: {
      medicine: "For minor burns (after 20 min cool water): Silver Sulfadiazine 1% cream locally + Ibuprofen 400mg (after food) or Paracetamol 500mg for pain.",
      sideEffects: "Ibuprofen can cause stomach acidity; Silver Sulfadiazine may cause mild stinging initially (avoid if sulfa-allergic).",
      onset: "Painkiller eases pain in 30–45 min; minor superficial burns heal in 7–14 days.",
      afterDos: ["Cover loosely with sterile non-stick gauze or cling film", "Keep hydrated and watch for pus or increasing redness"],
      afterDonts: ["Do NOT apply toothpaste, turmeric, ghee, or ice", "Do NOT burst blisters or peel stuck clothing"]
    },
    hi: {
      medicine: "हल्की जलन पर (20 मिनट ठंडे पानी के बाद): Silver Sulfadiazine 1% क्रीम लगाएँ + दर्द के लिए खाने के बाद Ibuprofen 400mg या Paracetamol 500mg।",
      sideEffects: "Ibuprofen से पेट में जलन हो सकती है; क्रीम से हल्की चुभन हो सकती है (सल्फा एलर्जी में न लगाएँ)।",
      onset: "दर्द की दवा 30–45 मिनट में असर दिखाती है; हल्का घाव 7–14 दिन में भरता है।",
      afterDos: ["साफ़ बिना रेशे वाले कपड़े या क्लिंग फ़िल्म से ढीला ढकें", "पानी पिएँ और मवाद या सूजन पर नज़र रखें"],
      afterDonts: ["टूथपेस्ट, हल्दी, घी या बर्फ़ न लगाएँ", "छाले न फोड़ें और चिपके कपड़े न खींचें"]
    }
  },
  choking: {
    en: {
      medicine: "NO medicine — immediate 5 back blows + 5 abdominal thrusts to clear the airway.",
      sideEffects: "Abdominal thrusts can cause temporary soreness; have a doctor check afterwards.",
      onset: "Clearing the airway restores breathing immediately.",
      afterDos: ["Encourage coughing if they can still breathe", "Call 112 if not cleared within seconds"],
      afterDonts: ["Do NOT give water or food to push it down", "Do NOT sweep fingers blindly into the throat"]
    },
    hi: {
      medicine: "कोई दवाई नहीं — तुरंत 5 बार पीठ पर थपकी और 5 बार पेट पर झटका देकर गला साफ़ करें।",
      sideEffects: "झटके से पेट में हल्का दर्द रह सकता है; बाद में डॉक्टर से जाँच कराएँ।",
      onset: "रास्ता साफ़ होते ही साँस तुरंत लौट आती है।",
      afterDos: ["खाँस पा रहे हों तो खाँसने दें", "तुरंत न निकले तो 112 बुलाएँ"],
      afterDonts: ["पानी या खाना देकर उतारने की कोशिश न करें", "गले में अंधाधुंध उँगली न डालें"]
    }
  },
  cpr: {
    en: {
      medicine: "NO oral pills — start hands-only CPR (100–120 chest compressions/min) and call 112.",
      sideEffects: "Rib soreness can occur from firm compressions — saving life comes first.",
      onset: "CPR maintains brain blood flow immediately until ambulance/AED arrives.",
      afterDos: ["Push 5 cm deep at centre of chest continuously", "Use an AED as soon as available"],
      afterDonts: ["Do NOT stop to give water or pills", "Do NOT pause repeatedly to check pulse"]
    },
    hi: {
      medicine: "मुँह से कोई दवाई न दें — तुरंत छाती दबाना (CPR: 100–120 बार/मिनट) शुरू करें और 112 बुलाएँ।",
      sideEffects: "दबाव से पसलियों में हल्का दर्द हो सकता है — जान बचाना सबसे ज़रूरी है।",
      onset: "CPR तुरंत दिमाग तक खून पहुँचाता रहता है जब तक एम्बुलेंस न आए।",
      afterDos: ["छाती के बीच में 5 सेमी गहरा लगातार दबाते रहें", "AED मिले तो तुरंत इस्तेमाल करें"],
      afterDonts: ["पानी या गोली देने के लिए न रुकें", "बार-बार नब्ज़ देखने के लिए न रुकें"]
    }
  },
  bleeding: {
    en: {
      medicine: "Stop bleeding with direct pressure first; once stopped on minor wounds, apply Povidone-Iodine (Betadine) solution.",
      sideEffects: "Povidone-Iodine can briefly sting; avoid if iodine-allergic.",
      onset: "Firm direct pressure slows bleeding within 5–10 minutes.",
      afterDos: ["Keep the injured limb raised above heart level", "Check if a Tetanus (TT) shot is needed if wound was dirty"],
      afterDonts: ["Do NOT remove the first blood-soaked cloth — layer more on top", "Do NOT put turmeric, soil, or ash on the wound"]
    },
    hi: {
      medicine: "पहले साफ़ कपड़े से ज़ोर से दबाकर खून रोकें; खून रुकने पर हल्के घाव पर Povidone-Iodine (Betadine) लगाएँ।",
      sideEffects: "Betadine लगाने पर हल्की जलन हो सकती है (आयोडीन एलर्जी में न लगाएँ)।",
      onset: "लगातार दबाव रखने से 5–10 मिनट में खून धीमा/बंद होने लगता है।",
      afterDos: ["चोट वाले अंग को दिल से ऊपर उठाकर रखें", "गंदी चीज़ से कटा हो तो टिटनेस (TT) का टीका लगवाएँ"],
      afterDonts: ["खून से भीगा पहला कपड़ा न हटाएँ — ऊपर और कपड़ा रखें", "घाव पर हल्दी, मिट्टी या राख न लगाएँ"]
    }
  },
  fracture: {
    en: {
      medicine: "Ibuprofen 400mg (after food) or Paracetamol 500mg for pain while heading to hospital for X-ray.",
      sideEffects: "Ibuprofen can cause acidity/stomach upset if taken empty stomach.",
      onset: "Painkiller starts working in 30–45 minutes.",
      afterDos: ["Splint and immobilize the limb above & below the break", "Apply cloth-wrapped ice for 15 minutes for swelling"],
      afterDonts: ["Do NOT massage or try to straighten the broken bone", "Do NOT apply hot balm or tight bandages"]
    },
    hi: {
      medicine: "अस्पताल ले जाते समय दर्द के लिए खाने के बाद Ibuprofen 400mg या Paracetamol 500mg दें।",
      sideEffects: "खाली पेट Ibuprofen लेने से पेट में एसिडिटी/जलन हो सकती है।",
      onset: "दर्द की दवा 30–45 मिनट में असर शुरू करती है।",
      afterDos: ["टूटी हड्डी को स्प्लिंट से स्थिर रखें", "सूजन पर कपड़े में लिपटी बर्फ़ से 15 मिनट सिकाई करें"],
      afterDonts: ["हड्डी की मालिश न करें या सीधा करने की कोशिश न करें", "गर्म बाम या बहुत कसी पट्टी न बाँधें"]
    }
  },
  heat: {
    en: {
      medicine: "ORS (Oral Rehydration Salts) in cool clean water if fully awake (Paracetamol is NOT effective for heatstroke).",
      sideEffects: "None at normal ORS dilution; giving fluids to a confused/unconscious person risks choking.",
      onset: "External water cooling + fanning lowers temperature within 15–30 minutes.",
      afterDos: ["Wet whole body & fan continuously; place wet cloths on neck/armpits", "Sip ORS slowly once alert"],
      afterDonts: ["Do NOT give water if confused or unconscious", "Do NOT rely on fever pills instead of physical cooling"]
    },
    hi: {
      medicine: "पूरे होश में हों तो ठंडे साफ़ पानी में ORS घोल दें (लू लगने में Paracetamol काम नहीं करती — शरीर ठंडा करना ज़रूरी है)।",
      sideEffects: "सही ORS घोल सुरक्षित है; बेहोश व्यक्ति को पिलाने से गले में अटक सकता है।",
      onset: "गीले कपड़े और पंखे से 15–30 मिनट में शरीर का तापमान घटने लगता है।",
      afterDos: ["पूरे शरीर पर पानी डालकर पंखा करें और गर्दन-बगल में गीला कपड़ा रखें", "होश में होने पर धीरे-धीरे ORS पिलाएँ"],
      afterDonts: ["बेहोश या भ्रमित व्यक्ति को पानी न पिलाएँ", "सिर्फ़ बुखार की गोली के भरोसे न बैठें"]
    }
  },
  heart: {
    en: {
      medicine: "Call 112 immediately. Only if doctor/helpline allows & no allergy: chew 1 Aspirin 300mg tablet.",
      sideEffects: "Aspirin thins blood and can irritate the stomach (avoid if ulcer/bleeding disorder/allergy).",
      onset: "Chewed Aspirin begins acting within 15–20 minutes while ambulance arrives.",
      afterDos: ["Sit at rest calmly and loosen tight clothes", "Start CPR immediately if unresponsive and not breathing"],
      afterDonts: ["Do NOT walk or drive yourself to hospital", "Do NOT eat food or ignore chest pressure"]
    },
    hi: {
      medicine: "तुरंत 112 बुलाएँ। सिर्फ़ डॉक्टर/हेल्पलाइन कहे और एलर्जी न हो तो: 1 Aspirin 300mg की गोली चबाकर खाएँ।",
      sideEffects: "Aspirin खून पतला करती है और पेट में जलन कर सकती है (अल्सर/एलर्जी में न लें)।",
      onset: "चबाकर लेने पर Aspirin 15–20 मिनट में असर शुरू करती है।",
      afterDos: ["आराम से बैठकर शांत रहें और तंग कपड़े ढीले करें", "बेहोश होकर साँस रुके तो तुरंत CPR शुरू करें"],
      afterDonts: ["खुद चलकर या गाड़ी चलाकर अस्पताल न जाएँ", "खाना न खाएँ और दर्द घटने का इंतज़ार न करें"]
    }
  },
  shock: {
    en: {
      medicine: "NO home pill — turn off power first, check breathing, and go to hospital for internal ECG/burn check.",
      sideEffects: "Internal heart rhythm effects can appear hours later even if skin looks fine.",
      onset: "Hospital monitoring is needed immediately.",
      afterDos: ["Cover surface burns with clean dry cloth", "Start CPR if not breathing after power is off"],
      afterDonts: ["Do NOT touch the person while power is live", "Do NOT apply ointments before hospital check"]
    },
    hi: {
      medicine: "कोई घरेलू दवाई नहीं — पहले बिजली बंद करें, साँस जाँचें और अंदरूनी जाँच (ECG) के लिए अस्पताल ले जाएँ।",
      sideEffects: "बाहर से ठीक दिखने पर भी अंदर दिल की धड़कन पर असर घंटों बाद दिख सकता है।",
      onset: "अस्पताल में तुरंत निगरानी ज़रूरी है।",
      afterDos: ["जले हुए हिस्से को साफ़ सूखे कपड़े से ढकें", "बिजली कटने के बाद साँस न हो तो CPR दें"],
      afterDonts: ["बिजली चालू रहते व्यक्ति को न छुएँ", "डॉक्टर के देखने से पहले कोई क्रीम न लगाएँ"]
    }
  },
  drown: {
    en: {
      medicine: "NO home medicine — start rescue breaths/CPR if not breathing and take to hospital.",
      sideEffects: "Secondary lung complications can develop 4–24 hours after near-drowning.",
      onset: "Immediate airway/oxygen care in hospital is essential.",
      afterDos: ["Keep warm with dry blankets on their side if breathing", "Observe in hospital even if awake"],
      afterDonts: ["Do NOT hang upside down or press stomach to drain water", "Do NOT give food/water immediately"]
    },
    hi: {
      medicine: "कोई घरेलू दवाई नहीं — साँस न आए तो CPR दें और तुरंत अस्पताल ले जाएँ।",
      sideEffects: "डूबने के 4–24 घंटे बाद भी फेफड़ों में पानी की दिक्कत आ सकती है।",
      onset: "अस्पताल में तुरंत ऑक्सीजन और निगरानी ज़रूरी है।",
      afterDos: ["साँस चल रही हो तो करवट पर लिटाकर सूखे कंबल से गर्म रखें", "होश में आने पर भी अस्पताल ज़रूर ले जाएँ"],
      afterDonts: ["उल्टा लटकाकर पेट से पानी निकालने की कोशिश न करें", "तुरंत कुछ खाने-पीने को न दें"]
    }
  },
  seizure: {
    en: {
      medicine: "NO oral pills during a fit — once fully awake, continue only the patient's regular prescribed anti-epileptic medicine.",
      sideEffects: "Giving pills during a fit can cause choking.",
      onset: "Most seizures stop naturally in 1–3 minutes; if >5 min, hospital emergency IV medicine is needed.",
      afterDos: ["Turn onto side once shaking stops and cushion head", "Let them rest quietly until confusion clears"],
      afterDonts: ["Do NOT put spoon, fingers, or water in mouth", "Do NOT hold limbs down forcefully"]
    },
    hi: {
      medicine: "दौरे के समय कोई गोली न दें — पूरा होश आने पर ही डॉक्टर द्वारा दी गई नियमित मिर्गी की दवा जारी रखें।",
      sideEffects: "दौरे में गोली या पानी देने से दम घुट सकता है।",
      onset: "ज़्यादातर दौरे 1–3 मिनट में रुकते हैं; 5 मिनट से ज़्यादा चलें तो अस्पताल में इंजेक्शन ज़रूरी है।",
      afterDos: ["काँपना रुकते ही करवट पर लिटाएँ और सिर के नीचे नरम कपड़ा रखें", "पूरी तरह होश आने तक आराम करने दें"],
      afterDonts: ["मुँह में चम्मच, उँगली या पानी न डालें", "हाथ-पैर ज़बरदस्ती दबाकर न रोकें"]
    }
  },
  poison: {
    en: {
      medicine: "NO home antidote — keep the poison container/packet and rush to hospital for specific antidote/activated charcoal.",
      sideEffects: "Home remedies or forced vomiting can burn the food pipe twice.",
      onset: "Immediate hospital care is critical; some poisons act 6–24 hours later.",
      afterDos: ["Bring the exact poison bottle/packet to doctors", "Place on side if unconscious and breathing"],
      afterDonts: ["Do NOT induce vomiting unless hospital/helpline tells you", "Do NOT give milk, salt water, or lemon"]
    },
    hi: {
      medicine: "घर पर कोई तोड़ या दवाई न दें — ज़हर का पैकेट/डिब्बा लेकर तुरंत अस्पताल जाएँ।",
      sideEffects: "ज़बरदस्ती उल्टी कराने से गले और पेट में दोबारा जलन हो सकती है।",
      onset: "तुरंत अस्पताल इलाज ज़रूरी है; कुछ ज़हर 6–24 घंटे बाद असर दिखाते हैं।",
      afterDos: ["ज़हर की शीशी या पैकेट डॉक्टर को दिखाने साथ ले जाएँ", "बेहोश हों पर साँस चले तो करवट पर लिटाएँ"],
      afterDonts: ["बिना डॉक्टर कहे उल्टी न करवाएँ", "दूध, नमक-पानी या घरेलू नुस्खे न दें"]
    }
  },
  mirgi: {
    en: {
      medicine: "NO oral medicine during seizure; continue regular prescribed anti-seizure medicine only after full consciousness.",
      sideEffects: "Oral pills during a seizure risk airway blockage.",
      onset: "Usually subsides in 1–3 minutes; call 112 if >5 minutes.",
      afterDos: ["Keep on left side with soft cushion under head", "Note exact start time of the fit"],
      afterDonts: ["Do NOT smell shoes/onion or put water in mouth", "Do NOT restrain movements"]
    },
    hi: {
      medicine: "दौरे में कोई दवाई न दें; पूरा होश आने के बाद ही नियमित निर्धारित दवा दें।",
      sideEffects: "दौरे के बीच मुँह में दवा डालने से साँस अटक सकती है।",
      onset: "आमतौर पर 1–3 मिनट में रुकता है; 5 मिनट से ज़्यादा हो तो 112 बुलाएँ।",
      afterDos: ["सिर के नीचे तकिया रखकर करवट पर लिटाएँ", "दौरे का समय नोट करें"],
      afterDonts: ["जूता न सुँघाएँ और मुँह में पानी न डालें", "मरीज़ को ज़बरदस्ती न पकड़ें"]
    }
  },
  asthma: {
    en: {
      medicine: "Patient's prescribed Salbutamol / Levosalbutamol rescue inhaler (1–2 puffs, ideally with a spacer).",
      sideEffects: "Temporary mild hand tremor or slightly faster heartbeat for 15–30 minutes.",
      onset: "Rescue inhaler opens airways within 5–10 minutes (lasts 4–6 hours).",
      afterDos: ["Sit upright leaning slightly forward and breathe slowly", "Rinse mouth after steroid inhalers; call 112 if no relief after 2 puffs"],
      afterDonts: ["Do NOT lie flat on the back", "Do NOT exceed prescribed puff frequency without medical advice"]
    },
    hi: {
      medicine: "मरीज़ का डॉक्टर द्वारा दिया गया Salbutamol / Levosalbutamol रेस्क्यू इनहेलर (1–2 पफ़, हो सके तो स्पेसर से)।",
      sideEffects: "15–30 मिनट के लिए हाथों में हल्की कंपकंपी या दिल की धड़कन थोड़ी तेज़ लग सकती है।",
      onset: "इनहेलर 5–10 मिनट में साँस की नली खोलना शुरू कर देता है (असर 4–6 घंटे)।",
      afterDos: ["सीधे बैठें और धीरे-धीरे लंबी साँस लें", "2 पफ़ के बाद भी आराम न मिले तो तुरंत 112 बुलाएँ"],
      afterDonts: ["मरीज़ को सीधा पीठ के बल न लिटाएँ", "बिना सलाह के बार-बार ज़्यादा पफ़ न लें"]
    }
  },
  lowsugar: {
    en: {
      medicine: "If awake: 15–20g fast glucose (3–4 tsp sugar in water, Glucose-D, or half glass fruit juice).",
      sideEffects: "Blood sugar may spike temporarily later — recheck after 15 min.",
      onset: "Symptoms (sweating/shaking) start improving in 10–15 minutes.",
      afterDos: ["Recheck sugar/symptoms after 15 minutes; eat a light meal/roti once stable", "If unconscious, call 112 for IV Dextrose"],
      afterDonts: ["Do NOT take Insulin during low sugar", "Do NOT pour juice/water into an unconscious person's mouth"]
    },
    hi: {
      medicine: "होश में हों तो: 15–20 ग्राम तुरंत मीठा (पानी में 3–4 चम्मच चीनी/ग्लूकोज़ पाउडर या आधा गिलास जूस)।",
      sideEffects: "बाद में शुगर थोड़ी बढ़ सकती है — 15 मिनट बाद दोबारा जाँच करें।",
      onset: "पसीना और काँपना 10–15 मिनट में ठीक होने लगता है।",
      afterDos: ["15 मिनट बाद फिर जाँचें और ठीक होने पर रोटी/बिस्किट जैसा हल्का खाना खाएँ", "बेहोश हों तो IV ग्लूकोज़ के लिए तुरंत 112 बुलाएँ"],
      afterDonts: ["लो शुगर में इंसुलिन बिल्कुल न लें", "बेहोश व्यक्ति के मुँह में पानी/जूस न डालें"]
    }
  },
  zeher: {
    en: {
      medicine: "NO home medicine — rush to hospital with the poison container for medical antidote.",
      sideEffects: "Home remedies worsen chemical injury.",
      onset: "Immediate hospital emergency care required.",
      afterDos: ["Carry the exact bottle/wrapper to the doctor", "Keep person on side if drowsy"],
      afterDonts: ["Do NOT force vomiting or give milk/oil", "Do NOT wait for symptoms to worsen"]
    },
    hi: {
      medicine: "घर पर कोई दवाई न दें — ज़हर का पैकेट साथ लेकर तुरंत अस्पताल जाएँ।",
      sideEffects: "घरेलू नुस्खे जले हुए पेट/गले को और नुकसान पहुँचाते हैं।",
      onset: "तुरंत अस्पताल का इलाज ज़रूरी है।",
      afterDos: ["ज़हर की शीशी/पैकेट साथ ले जाएँ", "सुस्ती हो तो करवट पर लिटाएँ"],
      afterDonts: ["उल्टी न करवाएँ और दूध/तेल न पिलाएँ", "लक्षण बढ़ने का इंतज़ार न करें"]
    }
  },
  eye: {
    en: {
      medicine: "Clean water or sterile Normal Saline (0.9%) wash for 15 min; preservative-free Lubricating Eye Drops (Carboxymethylcellulose) for mild irritation.",
      sideEffects: "Brief watering; NEVER use steroid/antibiotic drops without an eye doctor.",
      onset: "Flush relieves dust irritation within 5–10 minutes.",
      afterDos: ["Blink gently under clean water flow", "Cover lightly with clean cloth and see an eye doctor if pain persists"],
      afterDonts: ["Do NOT rub the eye", "Do NOT put rosewater, honey, or unprescribed steroid drops"]
    },
    hi: {
      medicine: "15 मिनट तक साफ़ पानी या स्टराइल सेलाइन से धोएँ; हल्की जलन में लुब्रिकेटिंग ड्रॉप (Carboxymethylcellulose) डाल सकते हैं।",
      sideEffects: "हल्का पानी आ सकता है; बिना डॉक्टर के स्टेरॉयड आई-ड्रॉप खतरनाक हैं।",
      onset: "धोने के 5–10 मिनट में धूल/जलन से राहत मिलने लगती है।",
      afterDos: ["साफ़ पानी में धीरे-धीरे पलकें झपकाएँ", "दर्द बना रहे तो साफ़ कपड़ा ढककर नेत्र डॉक्टर के पास जाएँ"],
      afterDonts: ["आँख को बिल्कुल न रगड़ें", "गुलाबजल, शहद या बिना सलाह के ड्रॉप न डालें"]
    }
  },
  "dog-bite": {
    en: {
      medicine: "Wash 15 min with soap + water, apply Povidone-Iodine (Betadine), and get Anti-Rabies Vaccine (ARV) at hospital the same day (+ Rabies Immunoglobulin if deep).",
      sideEffects: "ARV may cause mild injection-site soreness or low fever for 1 day.",
      onset: "Immediate soap washing removes most virus; ARV builds protection across Day 0, 3, 7, 14/28 doses.",
      afterDos: ["Complete ALL scheduled Anti-Rabies vaccine doses", "Ask doctor about a Tetanus (TT) booster"],
      afterDonts: ["Do NOT apply chilli, turmeric, lime, or oil on the bite", "Do NOT stitch/close a fresh bite tightly or skip vaccine even for pet dogs"]
    },
    hi: {
      medicine: "15 मिनट साबुन-पानी से धोकर Povidone-Iodine (Betadine) लगाएँ और उसी दिन अस्पताल में एंटी-रेबीज़ टीका (ARV) लगवाएँ।",
      sideEffects: "टीके की जगह पर 1 दिन हल्का दर्द या हल्का बुखार आ सकता है।",
      onset: "तुरंत साबुन से धोने से वायरस हटता है; ARV का पूरा कोर्स (Day 0, 3, 7, 14/28) सुरक्षा देता है।",
      afterDos: ["एंटी-रेबीज़ टीके की सभी तारीख़ें पूरी करें", "डॉक्टर से टिटनेस (TT) टीके के बारे में पूछें"],
      afterDonts: ["घाव पर मिर्च, हल्दी, चूना या तेल न लगाएँ", "पालतू कुत्ता हो तब भी टीका न छोड़ें और घाव को बंद न सिलवाएँ"]
    }
  },
  nosebleed: {
    en: {
      medicine: "Usually no pill needed — pinch soft nose 10–15 min. If dry nasal lining recurs, doctor may advise saline nasal spray.",
      sideEffects: "Swallowed blood can cause nausea/vomiting.",
      onset: "Steady pinching stops most nosebleeds within 10–15 minutes.",
      afterDos: ["Lean forward, breathe through mouth, cold cloth on nose bridge", "Rest quietly for 1–2 hours after bleeding stops"],
      afterDonts: ["Do NOT tilt head back or lie flat", "Do NOT blow, pick, or stuff cotton inside the nose for 12 hours"]
    },
    hi: {
      medicine: "आमतौर पर गोली की ज़रूरत नहीं — 10–15 मिनट नाक दबाएँ। सूखेपन से बार-बार हो तो डॉक्टर सेलाइन नेज़ल स्प्रे बताते हैं।",
      sideEffects: "खून गले में जाने से उल्टी आ सकती है।",
      onset: "लगातार दबाने से 10–15 मिनट में खून रुक जाता है।",
      afterDos: ["आगे झुकें, मुँह से साँस लें और नाक पर ठंडा कपड़ा रखें", "खून रुकने के बाद 1–2 घंटे आराम करें"],
      afterDonts: ["सिर पीछे न झुकाएँ और सीधा न लेटें", "12 घंटे तक नाक ज़ोर से न छिड़कें और अंदर रुई न ठूँसें"]
    }
  },
  fainting: {
    en: {
      medicine: "Once fully awake: ORS or Glucose water. No pills unless underlying condition is diagnosed.",
      sideEffects: "Giving water before full consciousness can cause choking.",
      onset: "Raising legs restores brain blood flow within 1–2 minutes.",
      afterDos: ["Keep lying down 10–15 min after waking before sitting up slowly", "Check blood sugar/BP if it happens again"],
      afterDonts: ["Do NOT make them stand up immediately", "Do NOT splash cold water aggressively or crowd around"]
    },
    hi: {
      medicine: "पूरा होश आने पर: ORS या ग्लूकोज़ पानी। बिना जाँच के कोई गोली न दें।",
      sideEffects: "आधे होश में पानी पिलाने से साँस की नली में जा सकता है।",
      onset: "पैर ऊपर उठाने से 1–2 मिनट में दिमाग में खून का बहाव ठीक होने लगता है।",
      afterDos: ["होश आने पर 10–15 मिनट लेटे रहें, फिर धीरे से बैठें", "दोबारा हो तो शुगर और बीपी जाँच कराएँ"],
      afterDonts: ["तुरंत खड़ा न करें", "चेहरे पर ज़ोर से पानी न मारें और भीड़ न लगाएँ"]
    }
  },
  headache: {
    en: {
      medicine: "Tension headache: Paracetamol 500mg or Ibuprofen 400mg (after food). Severe migraine: doctor-prescribed Naproxen or Sumatriptan.",
      sideEffects: "Ibuprofen/Naproxen can cause stomach acidity or ulcer irritation if taken empty stomach.",
      onset: "Starts working in 30–45 minutes; usually settles in 2–4 hours.",
      afterDos: ["Drink 1–2 glasses of water and rest in a dark, quiet room", "Place a cool damp cloth on forehead"],
      afterDonts: ["Do NOT take painkillers >2–3 days/week (causes rebound headaches)", "Do NOT take Ibuprofen on an empty stomach"]
    },
    hi: {
      medicine: "सामान्य सिर दर्द: Paracetamol 500mg या खाने के बाद Ibuprofen 400mg। तेज माइग्रेन में: डॉक्टर की सलाह से Naproxen या Sumatriptan।",
      sideEffects: "खाली पेट Ibuprofen/Naproxen लेने से पेट में एसिडिटी और जलन हो सकती है।",
      onset: "30–45 मिनट में असर शुरू होता है; 2–4 घंटे में आराम मिल जाता है।",
      afterDos: ["1–2 गिलास पानी पिएँ और कम रोशनी वाले शांत कमरे में आराम करें", "माथे पर ठंडी गीली पट्टी रखें"],
      afterDonts: ["हफ्ते में 2–3 दिन से ज़्यादा दर्द की गोली न लें", "खाली पेट Ibuprofen बिल्कुल न खाएँ"]
    }
  },
  fever: {
    en: {
      medicine: "Paracetamol 500mg/650mg (every 6 hrs if needed, max 4 doses/24h; weight-based syrup for kids) + ORS fluids.",
      sideEffects: "Generally safe; taking too much or combining multiple cold/fever pills can harm the liver.",
      onset: "Starts lowering fever in 30–45 minutes (effect lasts 4–6 hours); viral fever clears in 2–4 days.",
      afterDos: ["Sponge forehead/armpits with lukewarm water", "Drink plenty of ORS, coconut water, and rest"],
      afterDonts: ["Do NOT repeat Paracetamol sooner than 4–6 hours or mix two Paracetamol brands", "Do NOT give Aspirin to children/teens"]
    },
    hi: {
      medicine: "Paracetamol 500mg/650mg (ज़रूरत पर 6 घंटे बाद, 24 घंटे में अधिकतम 4 बार; बच्चों को वजन अनुसार सिरप) + ORS घोल।",
      sideEffects: "सही मात्रा में सुरक्षित; ज़्यादा खुराक या दो बुखार की दवाएँ मिलाने से लिवर को नुकसान हो सकता है।",
      onset: "30–45 मिनट में बुखार उतरना शुरू होता है (असर 4–6 घंटे); वायरल बुखार 2–4 दिन में ठीक होता है।",
      afterDos: ["माथे व बगल पर गुनगुने पानी की पट्टी करें", "खूब पानी, ORS और नारियल पानी पिएँ"],
      afterDonts: ["4–6 घंटे से पहले दूसरी गोली न दें और दो दवाएँ न मिलाएँ", "बच्चों को Aspirin न दें"]
    }
  },
  "stomach-pain": {
    en: {
      medicine: "Acidity/Gas: Antacid liquid/chewable (Aluminium-Magnesium Hydroxide + Simethicone, e.g. Digene) + Pantoprazole 40mg before breakfast (pharmacist/doctor advised). Cramping: Dicyclomine only if advised.",
      sideEffects: "Antacids may cause mild chalky taste or loose/hard stool; take 2 hrs apart from other pills.",
      onset: "Antacid relieves burning/gas in 10–15 min; Pantoprazole takes 1–2 hrs (full relief in 1–3 days).",
      afterDos: ["Stay upright for 30 min and sip lukewarm water", "Eat small, light non-spicy meals (curd rice, khichdi)"],
      afterDonts: ["Do NOT take Ibuprofen/Diclofenac/Aspirin (worsens ulcers & burning)", "Do NOT lie flat right after eating or drink tea/coffee"]
    },
    hi: {
      medicine: "गैस/एसिडिटी: एंटासिड सिरप/गोली (जैसे Digene — Aluminium-Magnesium + Simethicone) + डॉक्टर/फार्मासिस्ट की सलाह से खाली पेट Pantoprazole 40mg। मरोड़ में डॉक्टर सलाह पर Dicyclomine।",
      sideEffects: "एंटासिड से हल्का कब्ज़ या पतला मल हो सकता है; इसे अन्य दवाओं से 2 घंटे के अंतर पर लें।",
      onset: "एंटासिड 10–15 मिनट में जलन/गैस शांत करता है; Pantoprazole 1–2 घंटे में असर शुरू करता है।",
      afterDos: ["दवा के बाद 30 मिनट सीधे बैठें और गुनगुना पानी पिएँ", "हल्का बिना मिर्च-मसाले का खाना (दही, खिचड़ी) खाएँ"],
      afterDonts: ["Ibuprofen/Diclofenac जैसी दर्द की गोली न लें", "खाते ही सीधा न लेटें और चाय/कॉफ़ी न पिएँ"]
    }
  },
  "food-poisoning": {
    en: {
      medicine: "ORS (Electral) + Zinc 20mg daily (for diarrhea, 10–14 days as advised); Racecadotril or Ondansetron only if doctor advises for severe vomiting/diarrhea.",
      sideEffects: "Zinc on an empty stomach can cause mild nausea; ORS is safe when mixed in exact water.",
      onset: "ORS improves weakness within 30–60 min; most food poisoning settles in 24–48 hours.",
      afterDos: ["Sip ORS every 5–10 min (wait 20 min after vomiting)", "Eat banana, rice water, curd, khichdi once settled"],
      afterDonts: ["Do NOT take random antibiotics without a doctor", "Do NOT drink milk/fizzy sodas or gulp large glasses at once"]
    },
    hi: {
      medicine: "ORS घोल (Electral) + दस्त में Zinc 20mg (डॉक्टर की सलाह से); तेज़ उल्टी न रुके तो डॉक्टर की सलाह से Ondansetron।",
      sideEffects: "खाली पेट Zinc लेने से हल्का जी मिचला सकता है; सही पानी में घुला ORS पूरी तरह सुरक्षित है।",
      onset: "ORS 30–60 मिनट में कमज़ोरी घटाता है; ज़्यादातर फ़ूड पॉइज़निंग 24–48 घंटे में ठीक हो जाती है।",
      afterDos: ["हर 5–10 मिनट में छोटे घूँट ORS पिएँ (उल्टी के 20 मिनट बाद)", "आराम होने पर केला, माँड़, दही, खिचड़ी खाएँ"],
      afterDonts: ["बिना डॉक्टर पूछे एंटीबायोटिक न लें", "कोल्ड ड्रिंक, भारी खाना या एक साथ ज़्यादा पानी न पिएँ"]
    }
  },
  "limb-pain": {
    en: {
      medicine: "Topical Diclofenac gel on unbroken skin + Ibuprofen 400mg after food (or Paracetamol 500mg if acidity-prone).",
      sideEffects: "Oral Ibuprofen can irritate stomach; topical gel can cause mild skin redness if covered tightly.",
      onset: "Pain eases in 30–60 min; mild sprains recover in 5–10 days with R.I.C.E.",
      afterDos: ["Rest limb, Ice 15 min every 3 hrs, light crepe bandage, Elevate on pillow", "See doctor if unable to bear weight"],
      afterDonts: ["Do NOT massage or apply hot balm/heat in first 48 hours", "Do NOT wrap bandage tight enough to numb toes/fingers"]
    },
    hi: {
      medicine: "बिना कटी त्वचा पर Diclofenac जेल + खाने के बाद Ibuprofen 400mg (गैस की समस्या हो तो Paracetamol 500mg)।",
      sideEffects: "Ibuprofen से पेट में जलन हो सकती है; जेल को कसी पट्टी से ढकने पर हल्की लाली आ सकती है।",
      onset: "30–60 मिनट में दर्द घटता है; हल्की मोच R.I.C.E. से 5–10 दिन में ठीक होती है।",
      afterDos: ["आराम करें, पहले 48 घंटे बर्फ़ से सिकाई, हल्की क्रेप पट्टी और अंग को तकिये पर ऊपर रखें", "खड़ा न हुआ जाए तो एक्स-रे कराएँ"],
      afterDonts: ["ताज़ी मोच की मालिश या गर्म सिकाई पहले 48 घंटे न करें", "पट्टी इतनी न कसें कि उँगलियाँ सुन्न पड़ें"]
    }
  },
  "cold-cough": {
    en: {
      medicine: "Runny nose/sneezing: Cetirizine 10mg (bedtime) or Fexofenadine 120mg (non-drowsy). Dry cough: Dextromethorphan syrup; Wet mucus cough: Ambroxol/Guaifenesin syrup (pharmacist/doctor advised).",
      sideEffects: "Cetirizine & cough syrups often cause drowsiness and dry mouth.",
      onset: "Relieves sneezing/cough in 30–60 min; viral cold clears naturally in 5–7 days.",
      afterDos: ["Warm salt-water gargles 3x/day and gentle steam inhalation", "Drink warm water, ginger-tulsi tea"],
      afterDonts: ["Do NOT drive or operate machines after taking Cetirizine/sedating syrup", "Do NOT give OTC cough syrup to kids under 4 or honey under 1 year"]
    },
    hi: {
      medicine: "बहती नाक/छींक: रात को Cetirizine 10mg या दिन में Fexofenadine 120mg। सूखी खाँसी: Dextromethorphan सिरप; बलगम वाली खाँसी: Ambroxol/Guaifenesin सिरप (डॉक्टर/फार्मासिस्ट से पूछकर)।",
      sideEffects: "Cetirizine और खाँसी के सिरप से नींद/सुस्ती और मुँह सूखना हो सकता है।",
      onset: "30–60 मिनट में छींक/खाँसी में आराम आता है; वायरल जुकाम 5–7 दिन में ठीक होता है।",
      afterDos: ["दिन में 3 बार गुनगुने नमक-पानी से गरारे और भाप लें", "गुनगुना पानी या अदरक-तुलसी पिएँ"],
      afterDonts: ["Cetirizine लेकर गाड़ी या मशीन न चलाएँ", "4 साल से छोटे बच्चों को बिना डॉक्टर खाँसी का सिरप न दें"]
    }
  },
  toothache: {
    en: {
      medicine: "Ibuprofen 400mg after food (or Paracetamol 500mg if gastric ulcer); dentist may prescribe antibiotics only if abscess/swelling is present.",
      sideEffects: "Ibuprofen can cause stomach acidity if taken empty stomach.",
      onset: "Eases pain in 30–45 min for 4–6 hours (temporary until dental treatment).",
      afterDos: ["Rinse gently with warm salt water and apply cold pack on outer cheek", "Visit a dentist promptly"],
      afterDonts: ["Do NOT put aspirin tablet directly on the gum (causes chemical burn)", "Do NOT chew hard/hot/sweet foods on that side"]
    },
    hi: {
      medicine: "खाने के बाद Ibuprofen 400mg (या एसिडिटी हो तो Paracetamol 500mg); सूजन/मवाद हो तो डेंटिस्ट एंटीबायोटिक देते हैं।",
      sideEffects: "खाली पेट Ibuprofen से पेट में जलन हो सकती है।",
      onset: "30–45 मिनट में दर्द घटता है (असर 4–6 घंटे — पक्के इलाज के लिए डेंटिस्ट ज़रूरी है)।",
      afterDos: ["गुनगुने नमक-पानी से कुल्ला करें और गाल के बाहर ठंडी सिकाई करें", "जल्द डेंटिस्ट को दिखाएँ"],
      afterDonts: ["मसूड़े पर सीधे एस्पिरिन की गोली न रखें (छाला/जलन होती है)", "दर्द वाली तरफ़ से बहुत गर्म, ठंडा या मीठा न खाएँ"]
    }
  },
  "back-neck-pain": {
    en: {
      medicine: "Topical Diclofenac gel + Ibuprofen 400mg after food (or Paracetamol if gastric issue); muscle relaxants only if doctor-prescribed.",
      sideEffects: "Oral NSAIDs cause acidity; muscle relaxants cause drowsiness.",
      onset: "Pain eases in 30–60 min; muscle strain improves in 3–7 days.",
      afterDos: ["Ice pack first 48h then warm compress, gentle walking, upright sitting", "See doctor if pain radiates to legs or causes numbness"],
      afterDonts: ["Do NOT lift heavy loads or twist suddenly", "Do NOT take painkillers empty stomach"]
    },
    hi: {
      medicine: "Diclofenac जेल लगाएँ + खाने के बाद Ibuprofen 400mg (या Paracetamol); मसल रिलैक्सेंट सिर्फ़ डॉक्टर के लिखने पर।",
      sideEffects: "दर्द की गोली से एसिडिटी और मसल रिलैक्सेंट से नींद आ सकती है।",
      onset: "30–60 मिनट में आराम शुरू होता है; खिंचाव 3–7 दिन में ठीक होता है।",
      afterDos: ["पहले 48 घंटे ठंडी, फिर हल्की गर्म सिकाई और हल्का टहलना", "दर्द पैर तक जाए या सुन्नपन हो तो डॉक्टर को दिखाएँ"],
      afterDonts: ["भारी सामान न उठाएँ और अचानक न झुकें", "खाली पेट दर्द की गोली न खाएँ"]
    }
  },
  "minor-cut": {
    en: {
      medicine: "Wash with clean water, apply Povidone-Iodine (Betadine) or Mupirocin ointment (if minor infection risk) + clean bandage.",
      sideEffects: "Mild stinging on application; stop if rash develops.",
      onset: "Protects from infection immediately; small cuts heal in 4–7 days.",
      afterDos: ["Keep dressing clean and dry; change daily", "Get a Tetanus (TT) shot if caused by dirty/rusty metal"],
      afterDonts: ["Do NOT put turmeric, cow dung, mud, or toothpaste inside the cut", "Do NOT pick scabs"]
    },
    hi: {
      medicine: "साफ़ पानी से धोकर Povidone-Iodine (Betadine) या Mupirocin मलहम लगाएँ और साफ़ पट्टी बाँधें।",
      sideEffects: "लगाने पर हल्की जलन हो सकती है; दाने आएँ तो बंद करें।",
      onset: "तुरंत इन्फेक्शन से बचाता है; हल्का घाव 4–7 दिन में भर जाता है।",
      afterDos: ["पट्टी साफ़ और सूखी रखें, रोज़ बदलें", "जंग लगे या गंदे लोहे से कटा हो तो टिटनेस (TT) लगवाएँ"],
      afterDonts: ["घाव में हल्दी, गोबर, मिट्टी या टूथपेस्ट न भरें", "खुरंट को न उखाड़ें"]
    }
  },
  "insect-sting": {
    en: {
      medicine: "Bee/Wasp: Calamine lotion locally + Cetirizine 10mg (or Fexofenadine 120mg) for itching/swelling. Scorpion sting: Hospital care urgently.",
      sideEffects: "Cetirizine can cause drowsiness; watch closely for severe allergy.",
      onset: "Calamine soothes in 10–15 min; antihistamine reduces swelling in 30–60 min.",
      afterDos: ["Scrape out bee stinger sideways, wash with soap/water, ice 15 min", "Call 112 immediately if lips/throat swell"],
      afterDonts: ["Do NOT squeeze stinger with tweezers", "Do NOT delay hospital for scorpion sting (especially in children)"]
    },
    hi: {
      medicine: "मधुमक्खी/ततैया: Calamine लोशन लगाएँ + खुजली/सूजन पर Cetirizine 10mg (या Fexofenadine 120mg)। बिच्छू के डंक पर: तुरंत अस्पताल जाएँ।",
      sideEffects: "Cetirizine से नींद आ सकती है; गंभीर एलर्जी के लक्षणों पर नज़र रखें।",
      onset: "Calamine 10–15 मिनट में और Cetirizine 30–60 मिनट में आराम देती है।",
      afterDos: ["डंक को नाखून/कार्ड से खुरचकर निकालें, साबुन-पानी से धोकर बर्फ़ लगाएँ", "होंठ/गला सूजे तो तुरंत 112 बुलाएँ"],
      afterDonts: ["चिमटी से डंक को दबाकर न निकालें", "बच्चे को बिच्छू डंक में अस्पताल जाने में देरी न करें"]
    }
  },
  dehydration: {
    en: {
      medicine: "ORS (Oral Rehydration Salts — 1 packet in 1L clean water, or 6 tsp sugar + 1/2 tsp salt in 1L water).",
      sideEffects: "None when mixed in exact water amount; too-concentrated salt/sugar worsens diarrhea.",
      onset: "Restores energy and hydration within 30–60 minutes.",
      afterDos: ["Take small sips every 5–10 minutes and rest in shade", "Drink coconut water or chaach"],
      afterDonts: ["Do NOT drink cola/energy drinks or strong tea/coffee", "Do NOT wait if urine stops or confusion starts"]
    },
    hi: {
      medicine: "ORS घोल (1 लीटर साफ़ पानी में 1 पैकेट, या 1 लीटर पानी में 6 चम्मच चीनी + आधा चम्मच नमक)।",
      sideEffects: "सही पानी में घोलने पर कोई साइड इफेक्ट नहीं; गाढ़ा घोल नुकसान कर सकता है।",
      onset: "30–60 मिनट में कमज़ोरी और प्यास में सुधार दिखने लगता है।",
      afterDos: ["छाँव में बैठकर हर 5–10 मिनट में छोटे घूँट पिएँ", "नारियल पानी या छाछ भी लें"],
      afterDonts: ["कोल्ड ड्रिंक या ज़्यादा चाय-कॉफ़ी न पिएँ", "पेशाब बंद होने या चक्कर बढ़ने पर इंतज़ार न करें"]
    }
  },
  allergy: {
    en: {
      medicine: "Mild hives/itch: Fexofenadine 120mg (non-drowsy) or Cetirizine 10mg + Calamine lotion. Severe (lip/throat swelling): EpiPen + call 112.",
      sideEffects: "Cetirizine causes sleepiness and dry mouth; Fexofenadine is less sedating.",
      onset: "Oral antihistamine reduces itching/hives in 30–60 min; fades in 12–24 hrs.",
      afterDos: ["Stop the trigger medicine/food immediately and wash skin with cool water", "Watch breathing closely for 2 hours"],
      afterDonts: ["Do NOT drive after Cetirizine", "Do NOT wait if lips, tongue, or throat swell — call 112 at once"]
    },
    hi: {
      medicine: "हल्की खुजली/चकत्ते: Fexofenadine 120mg (बिना नींद वाली) या Cetirizine 10mg + Calamine लोशन। होंठ/गला सूजे तो: EpiPen व तुरंत 112।",
      sideEffects: "Cetirizine से सुस्ती व मुँह सूखना हो सकता है; Fexofenadine में नींद कम आती है।",
      onset: "30–60 मिनट में खुजली शांत होने लगती है; हल्के दाने 12–24 घंटे में बैठ जाते हैं।",
      afterDos: ["संदिग्ध दवा या खाना तुरंत बंद करें और ठंडे पानी से धोएँ", "2 घंटे तक साँस पर नज़र रखें"],
      afterDonts: ["Cetirizine लेकर ड्राइविंग न करें", "होंठ, जीभ या गले में सूजन हो तो बिल्कुल इंतज़ार न करें"]
    }
  },
  "pregnancy-emergency": {
    en: {
      medicine: "NO self-medication — take only doctor-prescribed pregnancy medicines (Iron/Folic acid) and call 102 / 112.",
      sideEffects: "Unprescribed painkillers (like Ibuprofen) can harm pregnancy.",
      onset: "Hospital care is required immediately for bleeding, severe pain, or labour.",
      afterDos: ["Lie comfortably on your left side and stay calm", "Keep antenatal medical card ready for hospital"],
      afterDonts: ["Do NOT take unprescribed painkillers or herbal remedies", "Do NOT walk or strain if bleeding"]
    },
    hi: {
      medicine: "खुद से कोई दवाई न लें — केवल डॉक्टर की दी हुई दवा जारी रखें और तुरंत 102 / 112 बुलाएँ।",
      sideEffects: "बिना सलाह की दर्द की दवा (जैसे Ibuprofen) गर्भावस्था में नुकसान कर सकती है।",
      onset: "रक्तस्राव, तेज़ दर्द या प्रसव पीड़ा में तुरंत अस्पताल पहुँचना ज़रूरी है।",
      afterDos: ["बाईं करवट (left side) आराम से लेटें", "अस्पताल के लिए जांच कार्ड साथ रखें"],
      afterDonts: ["बिना डॉक्टर पूछे दर्द की गोली या काढ़ा न लें", "रक्तस्राव होने पर चलें या ज़ोर न लगाएँ"]
    }
  },
  "blood-pressure": {
    en: {
      medicine: "Continue ONLY your regular doctor-prescribed BP medicine (do NOT take extra unprescribed pills); for low BP with dizziness, sip ORS.",
      sideEffects: "Doubling BP pills can drop pressure dangerously low.",
      onset: "Low BP improves with ORS/lying flat in 15–30 min; high BP with FAST stroke signs needs 112 immediately.",
      afterDos: ["Rest calmly and check FAST signs (Face, Arm, Speech)", "Call 112 if chest pain, slurred speech, or one-sided weakness"],
      afterDonts: ["Do NOT take extra BP tablets on your own", "Do NOT force water/pills if speech is slurred or drowsy"]
    },
    hi: {
      medicine: "सिर्फ़ अपनी नियमित डॉक्टर द्वारा दी गई बीपी की दवा लें (अपने मन से अतिरिक्त गोली न लें); लो बीपी में होश होने पर ORS पिएँ।",
      sideEffects: "डबल गोली लेने से बीपी अचानक बहुत नीचे गिर सकता है।",
      onset: "लो बीपी 15–30 मिनट में ORS/लेटने से सुधरता है; हाई बीपी में स्ट्रोक लक्षण हों तो तुरंत 112 बुलाएँ।",
      afterDos: ["शांत बैठकर FAST लक्षण (चेहरा, हाथ, बोलना) जाँचें", "सीने में दर्द या कमज़ोरी हो तो 112 बुलाएँ"],
      afterDonts: ["अपने मन से बीपी की अतिरिक्त गोली न खाएँ", "बोलने में लड़खड़ाहट या सुस्ती में पानी/गोली न दें"]
    }
  },
  "body-pain": {
    en: {
      medicine: "Paracetamol 500mg/650mg after food (avoid Ibuprofen/Diclofenac if dengue is possible) + ORS fluids.",
      sideEffects: "Generally mild; excess Paracetamol stresses liver.",
      onset: "Starts relieving ache in 30–45 minutes; viral body ache settles in 2–4 days.",
      afterDos: ["Sleep/rest well and drink 2.5–3L water/ORS", "Get blood test if fever/ache lasts >48 hrs"],
      afterDonts: ["Do NOT exceed 4 doses in 24 hours", "Do NOT take heavy NSAIDs if dengue is suspected"]
    },
    hi: {
      medicine: "हल्के खाने के बाद Paracetamol 500mg/650mg (डेंगू के शक में Ibuprofen/Diclofenac न लें) + ORS।",
      sideEffects: "सामान्य खुराक में सुरक्षित; अधिक मात्रा लिवर पर असर डाल सकती है।",
      onset: "30–45 मिनट में दर्द घटता है; वायरल बदन दर्द 2–4 दिन में ठीक होता है।",
      afterDos: ["पूरी नींद/आराम लें और पानी व ORS पिएँ", "48 घंटे से ज़्यादा बुखार/दर्द रहे तो जाँच कराएँ"],
      afterDonts: ["24 घंटे में 4 से ज़्यादा गोली न लें", "डेंगू के शक में तेज़ दर्द की गोली न खाएँ"]
    }
  },
  "ear-pain": {
    en: {
      medicine: "Oral Ibuprofen 400mg (after food) or Paracetamol 500mg for pain; ear drops ONLY after ENT/doctor checks eardrum.",
      sideEffects: "Putting wrong ear drops can worsen a perforated eardrum; Ibuprofen can cause acidity.",
      onset: "Oral painkiller eases pain in 30–45 min; ear infection needs 3–5 days doctor treatment.",
      afterDos: ["Sit upright and hold a warm dry cloth outside the ear for 10–15 min", "See a doctor if fluid/pus or fever appears"],
      afterDonts: ["Do NOT pour hot oil, garlic juice, or random drops in the ear", "Do NOT poke cotton earbuds inside"]
    },
    hi: {
      medicine: "दर्द के लिए खाने के बाद Ibuprofen 400mg या Paracetamol 500mg; कान की ड्रॉप केवल डॉक्टर के पर्दा जाँचने के बाद।",
      sideEffects: "पर्दे में छेद होने पर गलत ड्रॉप नुकसान करती है; Ibuprofen से एसिडिटी हो सकती है।",
      onset: "दवा 30–45 मिनट में दर्द कम करती है; इन्फेक्शन ठीक होने में डॉक्टर इलाज से 3–5 दिन लगते हैं।",
      afterDos: ["सीधे बैठकर कान के बाहर हल्का गुनगुना सूखा कपड़ा 10–15 मिनट रखें", "मवाद/पानी या बुखार हो तो डॉक्टर को दिखाएँ"],
      afterDonts: ["कान में गरम तेल, लहसुन या बिना सलाह की ड्रॉप न डालें", "कान के अंदर ईयरबड न डालें"]
    }
  },
  "period-pain": {
    en: {
      medicine: "Mefenamic Acid 250–500mg (or Mefenamic Acid + Dicyclomine, e.g. Meftal-Spas, doctor/pharmacist advised) after food.",
      sideEffects: "Can cause mild stomach upset, nausea, or dry mouth.",
      onset: "Starts easing cramps in 30–45 minutes; cramps usually settle within 1–2 days.",
      afterDos: ["Use a warm water bag on lower belly for 15–20 min", "Drink warm water and rest"],
      afterDonts: ["Do NOT take on an empty stomach", "Do NOT ignore very heavy bleeding or fainting"]
    },
    hi: {
      medicine: "खाने के बाद Mefenamic Acid (या डॉक्टर/फार्मासिस्ट की सलाह से Mefenamic Acid + Dicyclomine, जैसे Meftal-Spas)।",
      sideEffects: "हल्की मतली, पेट में जलन या मुँह सूखना हो सकता है।",
      onset: "30–45 मिनट में ऐंठन कम होती है; 1–2 दिन में आराम आ जाता है।",
      afterDos: ["पेट के निचले हिस्से पर गर्म पानी की बोतल से 15–20 मिनट सिकाई करें", "गुनगुना पानी पिएँ और आराम करें"],
      afterDonts: ["खाली पेट गोली न लें", "अत्यधिक रक्तस्राव या बेहोशी को नज़रअंदाज़ न करें"]
    }
  },
  constipation: {
    en: {
      medicine: "Isabgol (Psyllium husk 1–2 tsp in a full glass of warm water at bedtime); for stubborn constipation, Lactulose syrup (pharmacist/doctor advised).",
      sideEffects: "Mild gas/bloating initially; taking Isabgol without enough water can worsen blockage.",
      onset: "Isabgol works in 12–24 hours; Lactulose works in 24–48 hours.",
      afterDos: ["Drink an extra full glass of water right after Isabgol", "Walk 15–20 min and eat papaya/oats/greens"],
      afterDonts: ["Do NOT swallow Isabgol dry without plenty of water", "Do NOT strain heavily or overuse harsh laxatives daily"]
    },
    hi: {
      medicine: "रात को 1 गिलास गुनगुने पानी में 1–2 चम्मच ईसबगोल (Isabgol); ज़्यादा कब्ज़ में डॉक्टर/फार्मासिस्ट की सलाह से Lactulose सिरप।",
      sideEffects: "शुरुआत में हल्की गैस लग सकती है; कम पानी के साथ ईसबगोल लेने से पेट और रुक सकता है।",
      onset: "ईसबगोल 12–24 घंटे में और Lactulose 24–48 घंटे में असर दिखाता है।",
      afterDos: ["ईसबगोल के तुरंत बाद 1 गिलास सादा पानी और पिएँ", "15–20 मिनट टहलें और पपीता/सब्ज़ी खाएँ"],
      afterDonts: ["सूखा ईसबगोल कम पानी के साथ न लें", "शौच में ज़्यादा ज़ोर न लगाएँ"]
    }
  },
  "mouth-ulcer": {
    en: {
      medicine: "Choline Salicylate + Lidocaine mouth gel (e.g. Orasore/Zytee, pharmacist advised) + Vitamin B-Complex (B12/Folic acid).",
      sideEffects: "Mild 2–3 minute tingling/numbness on tongue after applying gel.",
      onset: "Gel numbs pain within 2–5 minutes; ulcer heals in 5–10 days.",
      afterDos: ["Wait 15–20 min after applying gel before eating/drinking", "Rinse gently with warm salt water 3x/day"],
      afterDonts: ["Do NOT swallow large amounts of gel", "Do NOT eat spicy, sour, or hard crispy food"]
    },
    hi: {
      medicine: "फार्मासिस्ट की सलाह से Choline Salicylate + Lidocaine माउथ जेल (जैसे Orasore/Zytee) + Vitamin B-Complex।",
      sideEffects: "जेल लगाने पर 2–3 मिनट जीभ पर हल्की झनझनाहट/सुन्नपन लग सकता है।",
      onset: "जेल 2–5 मिनट में दर्द शांत करता है; छाला 5–10 दिन में भर जाता है।",
      afterDos: ["जेल लगाने के 15–20 मिनट बाद ही कुछ खाएँ-पिएँ", "दिन में 3 बार गुनगुने नमक-पानी से कुल्ला करें"],
      afterDonts: ["जेल को निगलें नहीं", "तीखा, खट्टा या कड़क खाना न खाएँ"]
    }
  },
  "skin-rash": {
    en: {
      medicine: "Fungal Ringworm (Daad): Clotrimazole 1% or Terbinafine cream (2x daily for 2–4 weeks). Heat rash/allergy itch: Calamine lotion + Cetirizine 10mg.",
      sideEffects: "Cetirizine causes drowsiness; mild tingling on broken skin.",
      onset: "Itching calms in 30–60 min; fungal daad takes 2–4 weeks of continuous cream to cure fully.",
      afterDos: ["Keep area cool, clean, and dry; wear loose cotton", "Wash towels/clothes separately in hot water"],
      afterDonts: ["Do NOT apply steroid creams (Betnovate/Panderm/Quadriderm) on daad — it worsens fungus", "Do NOT stop antifungal cream early"]
    },
    hi: {
      medicine: "दाद (गोल चकत्ते): Clotrimazole 1% या Terbinafine क्रीम (दिन में 2 बार, 2–4 हफ्ते)। घमौरी/एलर्जी खुजली: Calamine लोशन + Cetirizine 10mg।",
      sideEffects: "Cetirizine से नींद आती है; कटी त्वचा पर हल्की जलन हो सकती है।",
      onset: "खुजली 30–60 मिनट में शांत होती है; दाद जड़ से ठीक होने में 2–4 हफ्ते लगते हैं।",
      afterDos: ["जगह को साफ़, सूखा रखें और ढीले सूती कपड़े पहनें", "तौलिया और कपड़े गर्म पानी से अलग धोएँ"],
      afterDonts: ["दाद पर Betnovate/Panderm/Quadriderm जैसी स्टेरॉयड क्रीम बिल्कुल न लगाएँ", "आराम दिखते ही क्रीम बीच में बंद न करें"]
    }
  },
  "dengue-malaria": {
    en: {
      medicine: "Paracetamol 500–650mg ONLY for fever/pain + continuous ORS. Malaria/Typhoid require doctor-prescribed treatment after blood test.",
      sideEffects: "Excess Paracetamol harms the liver; NSAIDs risk severe bleeding in dengue.",
      onset: "Fever drops in 30–45 min; full recovery takes 5–10 days under doctor monitoring.",
      afterDos: ["Get CBC / Dengue NS1 / Malaria blood test if fever lasts >48 hrs", "Drink ORS, coconut water continuously"],
      afterDonts: ["NEVER take Ibuprofen, Aspirin, or Diclofenac if dengue is possible", "Do NOT ignore gum/nose bleeding or severe belly pain"]
    },
    hi: {
      medicine: "बुखार/दर्द के लिए केवल Paracetamol 500–650mg + लगातार ORS। मलेरिया/टाइफाइड के लिए खून की जाँच के बाद डॉक्टर की दवा ज़रूरी है।",
      sideEffects: "ज़्यादा Paracetamol लिवर को नुकसान कर सकती है; डेंगू में NSAIDs से खून बहने का खतरा रहता है।",
      onset: "30–45 मिनट में बुखार घटता है; पूरी तरह ठीक होने में 5–10 दिन लगते हैं।",
      afterDos: ["48 घंटे से ज़्यादा बुखार हो तो CBC / Dengue / Malaria जाँच कराएँ", "ORS और नारियल पानी लगातार पिएँ"],
      afterDonts: ["डेंगू के शक में Ibuprofen, Aspirin या Diclofenac बिल्कुल न लें", "मसूड़ों/नाक से खून या तेज़ पेट दर्द को नज़रअंदाज़ न करें"]
    }
  },
  uti: {
    en: {
      medicine: "Urinary Alkalizer syrup (Disodium Hydrogen Citrate, e.g. Citralka, 2 tsp diluted in full glass water) for burning + doctor-prescribed antibiotic after urine test.",
      sideEffects: "Undiluted syrup causes stomach upset; mild frequent urination as you hydrate.",
      onset: "Alkalizer eases burning within 30–60 min; infection clears in 3–7 days with full antibiotic course.",
      afterDos: ["Dilute syrup in a full glass of water and drink 3L water/day", "Complete full prescribed course"],
      afterDonts: ["Do NOT take alkalizer undiluted or self-start random antibiotics", "Do NOT hold urine for long hours"]
    },
    hi: {
      medicine: "जलन कम करने के लिए Urinary Alkalizer सिरप (Disodium Hydrogen Citrate जैसे Citralka — 2 चम्मच 1 गिलास पानी में) + पेशाब जाँच के बाद डॉक्टर की एंटीबायोटिक।",
      sideEffects: "बिना पानी मिलाए पीने से पेट खराब हो सकता है।",
      onset: "Alkalizer 30–60 मिनट में जलन कम करता है; डॉक्टर की दवा से इन्फेक्शन 3–7 दिन में ठीक होता है।",
      afterDos: ["सिरप को पूरे गिलास पानी में मिलाकर पिएँ और दिन में 3 लीटर पानी लें", "दवा का कोर्स पूरा करें"],
      afterDonts: ["बिना पानी मिलाए सिरप न पिएँ और बिना जाँच एंटीबायोटिक न लें", "पेशाब ज़्यादा देर न रोकें"]
    }
  }
};

export function getMedicineProfile(guide, isHi = false) {
  if (!guide) return null;
  const entry = MEDICINE_PROFILES[guide.id];
  if (!entry) return null;
  return isHi ? entry.hi : entry.en;
}

export function getProtocolMedicine(guide, isHi = false) {
  const prof = getMedicineProfile(guide, isHi);
  return prof ? prof.medicine : "";
}

export function formatMedicineProfileText(profile, title, isHi = false) {
  if (!profile) return "";
  const dos = (profile.afterDos || []).map((d, i) => `${i + 1}. ${d}`).join("\n");
  const donts = (profile.afterDonts || []).map((d) => `• ${d}`).join("\n");
  return isHi
    ? `${title}\n\n💊 सही दवाई / इलाज:\n${profile.medicine}\n\n⚠️ संभावित साइड इफेक्ट्स:\n${profile.sideEffects}\n\n⏱️ असर और ठीक होने का समय:\n${profile.onset}\n\n✓ दवाई लेने के बाद क्या करें:\n${dos}\n\n✕ दवाई लेने के बाद क्या न करें:\n${donts}\n\nIn a serious emergency, call 112 immediately.`
    : `${title}\n\n💊 Recommended Medicine / Treatment:\n${profile.medicine}\n\n⚠️ Side Effects & Precautions:\n${profile.sideEffects}\n\n⏱️ Onset & Recovery Time:\n${profile.onset}\n\n✓ What to Do After Medicine:\n${dos}\n\n✕ What NOT to Do After Medicine:\n${donts}\n\nIn a serious emergency, call 112 immediately.`;
}

export const EXTRA_PROTOCOLS = [
  {
    id: "dog-bite",
    sev: "high",
    en: "Dog / Animal Bite",
    hi: "कुत्ते या जानवर का काटना",
    cat: "bite",
    kw: [
      "dog", "dog bite", "puppy", "cat bite", "monkey", "animal bite", "rabies",
      "kutta", "kutte", "kutta kaat", "kutte ne kaata", "bandar",
      "कुत्ता", "कुत्ते", "कुत्ते ने काटा", "बंदर", "रेबीज", "डॉग बाइट"
    ],
    phrases: [
      "dog bit me", "dog bite", "kutte ne kaat liya", "kutta kaat gaya",
      "कुत्ते ने काट लिया", "बंदर ने काट लिया"
    ],
    enD: "A dog, cat, monkey, or stray animal bit someone. Immediate washing and a rabies vaccine are essential.",
    hiD: "कुत्ते, बिल्ली, बंदर या किसी जानवर ने काटा है। तुरंत धोना और रेबीज़ का टीका बेहद ज़रूरी है।",
    enSteps: [
      "Wash the wound immediately under clean running water with soap for at least 15 minutes.",
      "Apply an antiseptic like Povidone-Iodine (Betadine) and cover loosely with sterile gauze.",
      "Visit a doctor or government hospital the same day for Anti-Rabies Vaccine."
    ],
    hiSteps: [
      "घाव को तुरंत साबुन और साफ़ बहते पानी से कम से कम 15 मिनट तक अच्छी तरह धोएँ।",
      "Povidone-Iodine (Betadine) लगाएँ और हल्की साफ़ पट्टी रखें।",
      "उसी दिन डॉक्टर या सरकारी अस्पताल जाकर एंटी-रेबीज़ टीका ज़रूर लगवाएँ।"
    ],
    enDont: "Do NOT apply chilli powder, turmeric, lime, or oil, and do NOT skip the vaccine even for pet dogs.",
    hiDont: "घाव पर मिर्च, हल्दी, चूना या तेल न लगाएँ, और पालतू कुत्ता हो तब भी टीका न छोड़ें।"
  },
  {
    id: "nosebleed",
    sev: "med",
    en: "Nosebleed (Nakseer)",
    hi: "नाक से खून (नकसीर)",
    cat: "wound",
    kw: [
      "nose", "nosebleed", "nose bleed", "bleeding nose", "nak", "naak", "nakseer",
      "naak se khoon", "नाक", "नकसीर", "नाक से खून", "नोज़ ब्लीड"
    ],
    phrases: ["naak se khoon aa raha hai", "nose is bleeding", "nakseer phoot gayi", "नाक से खून आ रहा है"],
    enD: "Blood dripping from one or both nostrils.",
    hiD: "एक या दोनों नथुनों से खून आना।",
    enSteps: [
      "Sit upright and lean slightly forward.",
      "Pinch the soft part of the nose firmly for 10–15 minutes while breathing through the mouth.",
      "Go to hospital if bleeding lasts over 20 minutes or follows a head injury."
    ],
    hiSteps: [
      "सीधे बैठें और हल्का सा आगे झुकें।",
      "नाक के नरम हिस्से को 10–15 मिनट तक दबाकर रखें और मुँह से साँस लें।",
      "20 मिनट में न रुके या सिर की चोट के बाद हो तो अस्पताल जाएँ।"
    ],
    enDont: "Do NOT tilt the head back, lie flat, or stuff cotton inside the nose.",
    hiDont: "सिर पीछे न झुकाएँ, सीधा न लेटें और नाक के अंदर रुई न ठूँसें।"
  },
  {
    id: "fainting",
    sev: "med",
    en: "Fainting / Sudden Dizziness",
    hi: "बेहोशी / अचानक चक्कर आना",
    cat: "heart",
    kw: [
      "faint", "fainting", "fainted", "dizzy", "dizziness", "lightheaded", "vertigo",
      "behosh", "behoshi", "chakkar", "गश", "बेहोशी", "चक्कर", "फेंट"
    ],
    phrases: ["chakkar aa raha hai", "behosh ho gaya", "feeling dizzy", "चक्कर आ रहा है", "बेहोश हो गया"],
    enD: "Sudden dizziness or brief fainting.",
    hiD: "अचानक चक्कर आना या कुछ सेकंड के लिए बेहोश होना।",
    enSteps: [
      "Check breathing; if breathing, lay flat and raise legs 30 cm.",
      "Loosen tight clothing and ensure fresh air.",
      "Call 112 if not awake within 1 minute."
    ],
    hiSteps: [
      "साँस जाँचें; साँस चल रही हो तो सीधा लिटाएँ और पैर 30 सेमी ऊपर रखें।",
      "तंग कपड़े ढीले करें और ताज़ी हवा आने दें।",
      "1 मिनट में होश न आए तो 112 बुलाएँ।"
    ],
    enDont: "Do NOT stand them up immediately or give water before full consciousness.",
    hiDont: "तुरंत खड़ा न करें और पूरा होश आए बिना पानी न पिलाएँ।"
  },
  {
    id: "headache",
    sev: "med",
    en: "Headache / Migraine",
    hi: "सिर दर्द / माइग्रेन",
    cat: "neuro",
    kw: [
      "headache", "head pain", "migraine", "sar dard", "sir dard", "sar", "sir",
      "सिर दर्द", "सर दर्द", "माइग्रेन", "सिर में दर्द", "हेडेक"
    ],
    phrases: ["sar dard ho raha hai", "sir me dard hai", "head is hurting", "सिर दर्द हो रहा है", "सर में दर्द है"],
    enD: "Throbbing or tension headache.",
    hiD: "सिर में दर्द या माइग्रेन।",
    enSteps: [
      "Rest in a dark, quiet room and drink 1–2 glasses of water.",
      "Place a cool damp cloth on the forehead for 15 minutes.",
      "Call 112 if headache is sudden/explosive or comes with fever, stiff neck, or blurred vision."
    ],
    hiSteps: [
      "शांत, कम रोशनी वाले कमरे में आराम करें और 1–2 गिलास पानी पिएँ।",
      "माथे पर 15 मिनट ठंडी गीली पट्टी रखें।",
      "अचानक भयंकर दर्द, बुखार, गर्दन अकड़ना या धुंधला दिखना हो तो 112 बुलाएँ।"
    ],
    enDont: "Do NOT take painkillers on an empty stomach or >2–3 days/week.",
    hiDont: "खाली पेट दर्द की गोली न लें और हफ्ते में 2–3 दिन से ज़्यादा न खाएँ।"
  },
  {
    id: "fever",
    sev: "med",
    en: "Fever (Bukhar)",
    hi: "बुखार",
    cat: "daily",
    kw: [
      "fever", "high fever", "temperature", "chills", "bukhar", "bukhaar", "tap",
      "बुखार", "तेज बुखार", "कंपकंपी", "फीवर"
    ],
    phrases: ["tez bukhar hai", "bukhar aa gaya", "high temperature", "बुखार हो गया है"],
    enD: "Elevated body temperature with chills or weakness.",
    hiD: "शरीर का तापमान बढ़ना और कमज़ोरी।",
    enSteps: [
      "Rest in light cotton clothes and drink plenty of ORS/water.",
      "Sponge forehead and armpits with lukewarm tap water.",
      "See a doctor if fever >103°F, lasts >3 days, or in a baby <3 months."
    ],
    hiSteps: [
      "हल्के सूती कपड़ों में आराम करें और खूब पानी व ORS पिएँ।",
      "माथे और बगल पर गुनगुने पानी की पट्टी रखें।",
      "103°F से ऊपर हो, 3 दिन से ज़्यादा रहे या छोटे शिशु को हो तो डॉक्टर को दिखाएँ।"
    ],
    enDont: "Do NOT use ice-cold water sponging or give Aspirin to children.",
    hiDont: "बर्फ़ के ठंडे पानी से पट्टी न करें और बच्चों को Aspirin न दें।"
  },
  {
    id: "stomach-pain",
    sev: "med",
    en: "Stomach Pain, Gas & Acidity",
    hi: "पेट दर्द, गैस और एसिडिटी",
    cat: "daily",
    kw: [
      "stomach", "stomach pain", "tummy", "belly", "abdomen", "gas", "acidity", "indigestion",
      "stomach cramp", "abdominal cramp", "pet", "pait", "pet dard", "pet me dard", "pet me jalan", "seene me jalan",
      "पेट", "पेट दर्द", "गैस", "एसिडिटी", "जलन", "मरोड़"
    ],
    phrases: ["pet me dard hai", "pet dard ho raha hai", "gas ban rahi hai", "stomach ache", "पेट में दर्द है"],
    enD: "Cramping, bloating, or burning acidity.",
    hiD: "पेट में मरोड़, गैस या एसिडिटी।",
    enSteps: [
      "Sit upright and sip lukewarm water slowly.",
      "Eat light non-spicy meals (curd, khichdi) and avoid lying flat right after eating.",
      "Go to hospital if pain is severe, lower-right sided, or comes with fever/vomiting."
    ],
    hiSteps: [
      "सीधे बैठें और धीरे-धीरे गुनगुना पानी पिएँ।",
      "हल्का बिना मिर्च-मसाले का खाना लें और खाते ही सीधा न लेटें।",
      "दर्द बहुत तेज़ हो, निचले दाएँ हिस्से में हो या बुखार/उल्टी हो तो अस्पताल जाएँ।"
    ],
    enDont: "Do NOT take Ibuprofen/Diclofenac on an aching stomach.",
    hiDont: "पेट दर्द में Ibuprofen/Diclofenac जैसी दर्द की गोली न लें।"
  },
  {
    id: "food-poisoning",
    sev: "med",
    en: "Food Poisoning / Vomiting & Diarrhea",
    hi: "फ़ूड पॉइज़निंग / उल्टी और दस्त",
    cat: "daily",
    kw: [
      "food poisoning", "vomit", "vomiting", "diarrhea", "diarrhoea", "loose motion", "dysentery",
      "ulti", "dast", "paachis", "उल्टी", "दस्त", "पेचिश", "फ़ूड पॉइज़निंग"
    ],
    phrases: ["ulti aur dast", "loose motions", "food poisoning", "उल्टी दस्त हो रहे हैं"],
    enD: "Vomiting or loose motions after contaminated food/water.",
    hiD: "खराब खाने-पानी के बाद उल्टी या पतले दस्त।",
    enSteps: [
      "Sip ORS slowly every 5–10 minutes to prevent dehydration.",
      "Eat light bland food (banana, khichdi, curd) once vomiting settles.",
      "See a doctor urgently if blood in stool, high fever, or unable to keep liquids down."
    ],
    hiSteps: [
      "पानी की कमी रोकने के लिए हर 5–10 मिनट में छोटे घूँट ORS पिएँ।",
      "उल्टी शांत होने पर केला, खिचड़ी, दही खाएँ।",
      "दस्त में खून, तेज़ बुखार या पानी भी न रुके तो तुरंत अस्पताल जाएँ।"
    ],
    enDont: "Do NOT take random antibiotics or fizzy cold drinks.",
    hiDont: "बिना सलाह की एंटीबायोटिक या कोल्ड ड्रिंक न लें।"
  },
  {
    id: "limb-pain",
    sev: "med",
    en: "Sprain, Strain & Joint Pain",
    hi: "मोच / हाथ-पैर या जोड़ में दर्द",
    cat: "bone",
    kw: [
      "sprain", "strain", "twist", "ankle", "wrist", "knee", "muscle", "muscle cramp",
      "leg pain", "leg cramp", "arm pain", "joint pain",
      "moch", "pair me dard", "haath me dard", "मोच", "कलाई", "टखना", "सूजन", "स्प्रेन"
    ],
    phrases: ["pair me moch", "haath me dard", "twisted ankle", "मोच आ गई", "पैर मुड़ गया"],
    enD: "Twisted joint or muscle strain with swelling.",
    hiD: "पैर/हाथ मुड़ना (मोच) या मांसपेशी खिंचना।",
    enSteps: [
      "Rest the joint and apply cloth-wrapped ice for 15–20 minutes.",
      "Wrap lightly with a crepe bandage and elevate on a pillow.",
      "See a doctor if you cannot bear weight or bone looks crooked."
    ],
    hiSteps: [
      "जोड़ को आराम दें और कपड़े में लिपटी बर्फ़ से 15–20 मिनट सिकाई करें।",
      "हल्की क्रेप पट्टी बाँधें और तकिये पर ऊपर रखें।",
      "वज़न न रखा जाए या हड्डी टेढ़ी दिखे तो डॉक्टर को दिखाएँ।"
    ],
    enDont: "Do NOT massage or apply heat in the first 48 hours.",
    hiDont: "ताज़ी मोच की मालिश या गर्म सिकाई पहले 48 घंटे न करें।"
  },
  {
    id: "cold-cough",
    sev: "med",
    en: "Cold, Cough & Sore Throat",
    hi: "सर्दी, खाँसी और गले में खराश",
    cat: "daily",
    kw: [
      "cold", "cough", "dry cough", "wet cough", "sore throat", "runny nose", "sneeze", "congestion",
      "sardi", "khansi", "zukam", "jukam", "gale me kharash", "सर्दी", "जुकाम", "खांसी", "खाँसी", "खराश"
    ],
    phrases: ["sardi khansi", "gale me dard", "cough and cold", "सर्दी जुकाम हो गया"],
    enD: "Runny nose, throat irritation, or cough.",
    hiD: "नाक बहना, खाँसी या गले में खराश।",
    enSteps: [
      "Gargle with warm salt water 3 times a day and inhale gentle steam.",
      "Drink warm fluids and rest your voice.",
      "See a doctor if trouble breathing, chest pain, or fever >3 days."
    ],
    hiSteps: [
      "दिन में 3 बार गुनगुने नमक-पानी से गरारे करें और भाप लें।",
      "गुनगुना पानी पिएँ और गले को आराम दें।",
      "साँस में दिक्कत, सीने में दर्द या 3 दिन से ज़्यादा बुखार हो तो डॉक्टर को दिखाएँ।"
    ],
    enDont: "Do NOT give OTC cough syrup to children under 4 or honey under 1 year.",
    hiDont: "4 साल से छोटे बच्चे को बिना डॉक्टर खाँसी का सिरप और 1 साल से कम को शहद न दें।"
  },
  {
    id: "toothache",
    sev: "med",
    en: "Toothache",
    hi: "दाँत दर्द",
    cat: "daily",
    kw: ["tooth", "toothache", "tooth pain", "dental", "gum", "daant", "dant", "daant dard", "दांत", "दाँत", "दांत दर्द", "मसूड़े"],
    phrases: ["daant me dard hai", "tooth hurts", "दांत में दर्द है"],
    enD: "Sharp or throbbing tooth or gum pain.",
    hiD: "दाँत या मसूड़ों में तेज़ दर्द।",
    enSteps: [
      "Rinse gently with warm salt water.",
      "Apply a cold compress on the outer cheek for 15 minutes.",
      "See a dentist promptly — urgent if facial swelling or fever occurs."
    ],
    hiSteps: [
      "गुनगुने नमक के पानी से धीरे-धीरे कुल्ला करें।",
      "गाल के बाहर से 15 मिनट ठंडी सिकाई करें।",
      "जल्द डेंटिस्ट को दिखाएँ — चेहरे पर सूजन या बुखार हो तो तुरंत जाएँ।"
    ],
    enDont: "Do NOT place aspirin tablets directly on the gum.",
    hiDont: "मसूड़े पर सीधे एस्पिरिन की गोली न रखें।"
  },
  {
    id: "back-neck-pain",
    sev: "med",
    en: "Back & Neck Pain",
    hi: "कमर और गर्दन दर्द",
    cat: "bone",
    kw: ["back pain", "neck pain", "spine", "lower back", "stiff neck", "kamar", "kamar dard", "peeth", "gardan", "कमर", "पीठ", "गर्दन", "कमर दर्द"],
    phrases: ["kamar me dard hai", "back is hurting", "gardan akad gayi", "कमर में दर्द है"],
    enD: "Muscle strain or stiffness in back or neck.",
    hiD: "कमर, पीठ या गर्दन में खिंचाव या दर्द।",
    enSteps: [
      "Avoid heavy lifting and keep gentle upright posture.",
      "Cold pack first 48 hrs after strain, then warm compress.",
      "See a doctor urgently if pain followed a fall or causes leg numbness."
    ],
    hiSteps: [
      "भारी सामान न उठाएँ और सीधे बैठें।",
      "पहले 48 घंटे ठंडी सिकाई, फिर हल्की गर्म सिकाई करें।",
      "गिरने के बाद हो या पैरों में सुन्नपन हो तो तुरंत डॉक्टर को दिखाएँ।"
    ],
    enDont: "Do NOT move someone after a serious fall with neck/back pain (call 112).",
    hiDont: "गिरने के बाद गर्दन/पीठ में दर्द हो तो व्यक्ति को न हिलाएँ (112 बुलाएँ)।"
  },
  {
    id: "minor-cut",
    sev: "med",
    en: "Minor Cut & Scrape",
    hi: "हल्का कटना या छिलना",
    cat: "wound",
    kw: ["minor cut", "scrape", "scratch", "graze", "bruise", "small cut", "chhilna", "kharonch", "ungli kat", "हल्का कटना", "छिलना", "खरोंच"],
    phrases: ["ungli kat gayi", "chhil gaya", "small cut on finger", "उंगली कट गई"],
    enD: "Shallow cut or grazed skin without heavy bleeding.",
    hiD: "हल्का कटना या छिलना।",
    enSteps: [
      "Wash hands and rinse the cut under clean running water.",
      "Apply Povidone-Iodine (Betadine) and cover with a clean bandage.",
      "Get a Tetanus shot if caused by dirty or rusty metal."
    ],
    hiSteps: [
      "हाथ धोकर घाव को साफ़ बहते पानी से धोएँ।",
      "Povidone-Iodine (Betadine) लगाकर साफ़ पट्टी बाँधें।",
      "जंग लगे या गंदे लोहे से कटा हो तो टिटनेस का टीका लगवाएँ।"
    ],
    enDont: "Do NOT put soil, ash, cow dung, or turmeric inside the wound.",
    hiDont: "घाव में मिट्टी, राख, गोबर या हल्दी न भरें।"
  },
  {
    id: "insect-sting",
    sev: "high",
    en: "Bee, Wasp or Scorpion Sting",
    hi: "मधुमक्खी, ततैया या बिच्छू का डंक",
    cat: "bite",
    kw: ["bee", "wasp", "hornet", "insect", "sting", "scorpion", "ant bite", "insect bite", "madhumakkhi", "tataiya", "bichhu", "bichhoo", "dank", "keeda", "मधुमक्खी", "ततैया", "बिच्छू", "डंक", "कीड़ा"],
    phrases: ["bee sting", "madhumakkhi ne kaat liya", "bichhu ne dank mara", "scorpion sting", "मधुमक्खी ने डंक मारा", "बिच्छू ने काट लिया"],
    enD: "Pain or swelling from bee, wasp, or scorpion sting.",
    hiD: "मधुमक्खी, ततैया या बिच्छू का डंक।",
    enSteps: [
      "Scrape out bee stinger sideways (do not squeeze), wash with soap/water, and apply ice 15 min.",
      "For scorpion sting (especially in children): go to hospital immediately.",
      "Call 112 if lips/tongue swell or breathing becomes hard."
    ],
    hiSteps: [
      "डंक को नाखून/कार्ड से खुरचकर निकालें (दबाएँ नहीं), साबुन-पानी से धोकर बर्फ़ लगाएँ।",
      "बिच्छू के डंक (खासकर बच्चों में) होने पर तुरंत अस्पताल ले जाएँ।",
      "होंठ/जीभ सूजे या साँस में दिक्कत हो तो 112 बुलाएँ।"
    ],
    enDont: "Do NOT squeeze a bee stinger or delay hospital for a scorpion sting.",
    hiDont: "डंक को दबाकर न निकालें और बिच्छू डंक में अस्पताल जाने में देरी न करें।"
  },
  {
    id: "dehydration",
    sev: "med",
    en: "Weakness & Dehydration",
    hi: "कमज़ोरी और पानी की कमी",
    cat: "daily",
    kw: ["weak", "weakness", "dehydration", "thirst", "dry mouth", "tired", "fatigue", "kamzori", "thakan", "pani ki kami", "ors", "कमज़ोरी", "कमजोरी", "थकान", "पानी की कमी"],
    phrases: ["bahut kamzori lag rahi hai", "feeling very weak", "dehydrated", "बहुत कमजोरी है"],
    enD: "Fluid and salt loss causing weakness or dry mouth.",
    hiD: "पानी-नमक की कमी से कमज़ोरी।",
    enSteps: [
      "Rest in shade and sip ORS slowly every 5–10 minutes.",
      "Coconut water or chaach also help restore salts.",
      "See a doctor if unable to keep fluids down or very little urine."
    ],
    hiSteps: [
      "छाँव में आराम करें और हर 5–10 मिनट में ORS के घूँट पिएँ।",
      "नारियल पानी या छाछ भी लें।",
      "पानी भी न पचे या पेशाब बहुत कम हो तो डॉक्टर को दिखाएँ।"
    ],
    enDont: "Do NOT drink colas or excessive tea/coffee.",
    hiDont: "कोल्ड ड्रिंक या ज़्यादा चाय-कॉफ़ी न पिएँ।"
  },
  {
    id: "allergy",
    sev: "high",
    en: "Allergic Reaction / Hives",
    hi: "एलर्जी / चकत्ते और सूजन",
    cat: "airway",
    kw: ["allergy", "allergic", "anaphylaxis", "hives", "rash", "itching", "swollen lips", "khujli", "daane", "chakatte", "सूजन", "एलर्जी", "खुजली", "चकत्ते", "दाने"],
    phrases: ["allergic reaction", "swelling on face", "body itching rash", "पूरे शरीर में खुजली"],
    enD: "Sudden itchy rash, hives, or swelling.",
    hiD: "अचानक खुजली, दाने या सूजन।",
    enSteps: [
      "Stop the trigger food/medicine and wash skin with cool water.",
      "For lip/tongue/throat swelling or breathing difficulty, CALL 112 AT ONCE.",
      "For mild skin hives only, use antihistamine/Calamine as advised."
    ],
    hiSteps: [
      "संदिग्ध दवा या खाना तुरंत रोकें और ठंडे पानी से धोएँ।",
      "होंठ, जीभ या गला सूजे या साँस में दिक्कत हो तो तुरंत 112 बुलाएँ।",
      "हल्की खुजली पर डॉक्टर की सलाह से एंटी-एलर्जी दवा/लोशन लें।"
    ],
    enDont: "Do NOT wait if lips or throat swell.",
    hiDont: "होंठ या गला सूजने पर बिल्कुल इंतज़ार न करें।"
  },
  {
    id: "pregnancy-emergency",
    sev: "high",
    en: "Pregnancy / Maternal Emergency",
    hi: "गर्भावस्था आपात स्थिति (102 / 112)",
    cat: "maternal",
    kw: ["pregnant", "pregnancy", "labour", "labor", "delivery", "miscarriage", "garbh", "garbhvati", "prasav", "गर्भवती", "गर्भावस्था", "प्रसव"],
    phrases: ["pregnant woman", "pregnancy pain", "labour pain", "गर्भवती महिला"],
    enD: "Urgent pregnancy symptoms.",
    hiD: "गर्भावस्था में आपात स्थिति।",
    enSteps: [
      "Call 102 (Maternal Ambulance) or 112 immediately.",
      "Lie comfortably on the left side and stay calm.",
      "Take only doctor-prescribed pregnancy medicines."
    ],
    hiSteps: [
      "तुरंत 102 (मातृत्व एम्बुलेंस) या 112 पर कॉल करें।",
      "आराम से बाईं करवट लिटाएँ और शांत रहें।",
      "केवल डॉक्टर की बताई दवा ही लें।"
    ],
    enDont: "Do NOT take unprescribed painkillers or delay hospital transport.",
    hiDont: "बिना डॉक्टर की सलाह के दर्द की गोली न लें और अस्पताल जाने में देरी न करें।"
  },
  {
    id: "blood-pressure",
    sev: "high",
    en: "High / Low Blood Pressure & Stroke Signs",
    hi: "हाई / लो ब्लड प्रेशर और स्ट्रोक के लक्षण",
    cat: "heart",
    kw: ["blood pressure", "high blood pressure", "low blood pressure", "high bp", "low bp", "bp", "hypertension", "stroke", "paralysis", "face droop", "slurred speech", "ब्लड प्रेशर", "बीपी", "हाई बीपी", "लो बीपी", "स्ट्रोक", "लकवा"],
    phrases: ["high blood pressure", "low blood pressure", "bp high ho gaya", "bp low ho gaya", "ब्लड प्रेशर बढ़ गया", "बीपी कम हो गया"],
    enD: "Very high/low BP or stroke warning signs.",
    hiD: "हाई/लो बीपी या स्ट्रोक के लक्षण।",
    enSteps: [
      "Rest calmly and check FAST signs (Face drooping, Arm weakness, Slurred speech).",
      "Call 112 immediately if any FAST sign, chest pain, or severe headache.",
      "For low BP with dizziness (if fully awake), lie flat with legs raised and sip ORS."
    ],
    hiSteps: [
      "शांत बैठें और FAST लक्षण जाँचें (चेहरा झुकना, एक हाथ कमज़ोर, बोलने में लड़खड़ाहट)।",
      "कोई भी FAST लक्षण, सीने में दर्द या तेज़ सिर दर्द हो तो तुरंत 112 बुलाएँ।",
      "लो बीपी में होश होने पर पैर ऊपर करके लिटाएँ और ORS पिएँ।"
    ],
    enDont: "Do NOT take extra unprescribed BP pills.",
    hiDont: "अपने मन से बीपी की अतिरिक्त गोली न लें।"
  },
  {
    id: "body-pain",
    sev: "med",
    en: "Body Ache & Fatigue",
    hi: "बदन दर्द और थकान",
    cat: "daily",
    kw: ["body pain", "body ache", "muscle ache", "badan dard", "sharir me dard", "hath pair dard", "बदन दर्द", "शरीर में दर्द", "थकान"],
    phrases: ["badan dard ho raha hai", "body is aching", "पूरे शरीर में दर्द"],
    enD: "Generalized body ache or viral soreness.",
    hiD: "पूरे शरीर में दर्द या थकान।",
    enSteps: [
      "Rest well and drink plenty of water/ORS.",
      "See a doctor if high fever lasts >48 hrs or rash/joint pain develops."
    ],
    hiSteps: [
      "अच्छी तरह आराम करें और पर्याप्त पानी व ORS पिएँ।",
      "48 घंटे से ज़्यादा बुखार या जोड़ों में तेज़ दर्द हो तो डॉक्टर को दिखाएँ।"
    ],
    enDont: "Do NOT take Ibuprofen/Diclofenac if dengue is suspected.",
    hiDont: "डेंगू के शक में Ibuprofen/Diclofenac न लें।"
  },
  {
    id: "ear-pain",
    sev: "med",
    en: "Ear Pain (Kaan Dard)",
    hi: "कान दर्द",
    cat: "daily",
    kw: ["ear pain", "earache", "ear", "kaan", "kaan dard", "kaan me dard", "कान", "कान दर्द", "कान में दर्द"],
    phrases: ["kaan me dard hai", "ear is hurting", "कान में दर्द है"],
    enD: "Aching or blocked ear.",
    hiD: "कान में दर्द या भारीपन।",
    enSteps: [
      "Sit upright and place a warm dry cloth outside the ear 10–15 min.",
      "See an ENT/doctor if discharge, fever, or pain >24–48 hrs."
    ],
    hiSteps: [
      "सीधे बैठें और कान के बाहर हल्का गुनगुना सूखा कपड़ा 10–15 मिनट रखें।",
      "मवाद/पानी निकले, बुखार हो या 24–48 घंटे में ठीक न हो तो डॉक्टर को दिखाएँ।"
    ],
    enDont: "Do NOT pour hot oil or unprescribed drops into the ear.",
    hiDont: "कान में गरम तेल या बिना सलाह की ड्रॉप न डालें।"
  },
  {
    id: "period-pain",
    sev: "med",
    en: "Menstrual / Period Cramps",
    hi: "पीरियड्स का दर्द",
    cat: "daily",
    kw: ["period", "periods", "period pain", "menstrual", "mahavari", "periods me dard", "पीरियड", "माहवारी", "पीरियड्स में दर्द"],
    phrases: ["period pain", "periods me pet dard", "पीरियड्स में दर्द"],
    enD: "Lower belly cramping during periods.",
    hiD: "माहवारी के दौरान पेट के निचले हिस्से में दर्द।",
    enSteps: [
      "Apply a warm water bag on the lower belly for 15–20 min and sip warm water.",
      "See a doctor if bleeding is very heavy or fever develops."
    ],
    hiSteps: [
      "पेट के निचले हिस्से पर गर्म पानी की बोतल से 15–20 मिनट सिकाई करें और गुनगुना पानी पिएँ।",
      "अत्यधिक रक्तस्राव या बुखार हो तो डॉक्टर को दिखाएँ।"
    ],
    enDont: "Do NOT take pain pills on an empty stomach.",
    hiDont: "खाली पेट दर्द की गोली न लें।"
  },
  {
    id: "constipation",
    sev: "med",
    en: "Constipation (Kabz)",
    hi: "कब्ज़ (पेट साफ़ न होना)",
    cat: "daily",
    kw: ["constipation", "kabz", "pet saaf nahi", "stool hard", "कब्ज", "कब्ज़", "पेट साफ नहीं"],
    phrases: ["kabz ho gayi hai", "pet saaf nahi ho raha", "कब्ज़ हो गई है"],
    enD: "Hard, infrequent stools.",
    hiD: "मल कड़ा होना या पेट साफ़ न होना।",
    enSteps: [
      "Drink warm water in the morning and eat fiber-rich foods (papaya, salad, oats).",
      "Walk 15–20 min daily; see a doctor if >1 week or blood/pain occurs."
    ],
    hiSteps: [
      "सुबह गुनगुना पानी पिएँ और पपीता, सलाद, रेशेदार खाना लें।",
      "रोज़ 15–20 मिनट टहलें; 1 हफ्ते से ज़्यादा रहे या खून आए तो डॉक्टर को दिखाएँ।"
    ],
    enDont: "Do NOT strain heavily or take Isabgol without plenty of water.",
    hiDont: "ज़्यादा ज़ोर न लगाएँ और बिना पर्याप्त पानी के ईसबगोल न लें।"
  },
  {
    id: "mouth-ulcer",
    sev: "med",
    en: "Mouth Ulcer (Chhale)",
    hi: "मुँह के छाले",
    cat: "daily",
    kw: ["mouth ulcer", "ulcer", "canker", "chhale", "muh me chhale", "jeebh me chhale", "छाले", "मुंह के छाले", "मुँह के छाले"],
    phrases: ["muh me chhale ho gaye", "mouth ulcers", "मुँह में छाले"],
    enD: "Painful sores inside the mouth or tongue.",
    hiD: "मुँह या जीभ पर दर्दनाक छाले।",
    enSteps: [
      "Rinse gently with warm salt water 3 times a day.",
      "Eat soft cool foods (curd, khichdi); see a doctor if lasting >2 weeks."
    ],
    hiSteps: [
      "दिन में 3 बार गुनगुने नमक-पानी से हल्का कुल्ला करें।",
      "दही, खिचड़ी जैसा नरम खाना खाएँ; 2 हफ्ते से ज़्यादा रहे तो डॉक्टर को दिखाएँ।"
    ],
    enDont: "Do NOT eat spicy/sour foods or press the ulcer.",
    hiDont: "तीखा/खट्टा न खाएँ और छाले को कुरेदें नहीं।"
  },
  {
    id: "skin-rash",
    sev: "med",
    en: "Skin Rash, Itching or Ringworm (Daad / Khujli)",
    hi: "त्वचा पर खुजली, दाने या दाद",
    cat: "daily",
    kw: ["skin rash", "fungal", "ringworm", "daad", "khaj", "khujli", "itching", "ghamauri", "दाद", "खाज", "खुजली", "घमौरी", "रैश"],
    phrases: ["skin itching", "daad ho gaya", "khujli ho rahi hai", "खुजली हो रही है"],
    enD: "Itchy rash, heat rash, or fungal ringworm.",
    hiD: "खुजली, लाल दाने या दाद।",
    enSteps: [
      "Keep skin clean, cool, and completely dry in loose cotton clothes.",
      "See a doctor if rash spreads rapidly, oozes pus, or causes fever."
    ],
    hiSteps: [
      "जगह को साफ़ और सूखा रखें और ढीले सूती कपड़े पहनें।",
      "दाने तेज़ी से फैलें, मवाद आए या बुखार हो तो डॉक्टर को दिखाएँ।"
    ],
    enDont: "Do NOT apply steroid creams (Betnovate/Panderm) on fungal ringworm.",
    hiDont: "दाद पर बिना डॉक्टर के स्टेरॉयड क्रीम (Betnovate/Panderm) न लगाएँ।"
  },
  {
    id: "dengue-malaria",
    sev: "high",
    en: "Dengue, Malaria or Typhoid Fever",
    hi: "डेंगू, मलेरिया या टाइफाइड बुखार",
    cat: "daily",
    kw: ["dengue", "dengue fever", "malaria", "typhoid", "platelets", "डेंगू", "मलेरिया", "टाइफाइड", "प्लेटलेट्स"],
    phrases: ["dengue fever", "malaria fever", "typhoid fever", "डेंगू बुखार"],
    enD: "High fever with severe body/eye pain or suspected dengue/malaria/typhoid.",
    hiD: "तेज़ बुखार, बदन दर्द या डेंगू/मलेरिया/टाइफाइड का शक।",
    enSteps: [
      "Take Paracetamol only for fever and drink ORS/coconut water continuously.",
      "Get blood tests (CBC, NS1, Malaria, Typhoid) if fever lasts >48 hrs.",
      "Go to hospital immediately if gum/nose bleeding, severe belly pain, or extreme drowsiness."
    ],
    hiSteps: [
      "बुखार के लिए केवल Paracetamol लें और लगातार ORS व नारियल पानी पिएँ।",
      "48 घंटे से ज़्यादा बुखार रहे तो खून की जाँच (CBC, Dengue, Malaria, Typhoid) कराएँ।",
      "नाक/मसूड़ों से खून, तेज़ पेट दर्द या ज़्यादा सुस्ती हो तो तुरंत अस्पताल जाएँ।"
    ],
    enDont: "Do NOT take Ibuprofen, Aspirin, or Diclofenac in suspected dengue.",
    hiDont: "डेंगू के शक में Ibuprofen, Aspirin या Diclofenac बिल्कुल न लें।"
  },
  {
    id: "uti",
    sev: "med",
    en: "Urinary Burning / UTI",
    hi: "पेशाब में जलन (UTI)",
    cat: "daily",
    kw: ["uti", "urine", "urine infection", "burning pee", "peshab", "peshab me jalan", "पेशाब", "पेशाब में जलन"],
    phrases: ["peshab me jalan", "burning while urinating", "पेशाब में जलन"],
    enD: "Pain or burning while passing urine.",
    hiD: "पेशाब में जलन या दर्द।",
    enSteps: [
      "Drink 3L clean water daily to flush bacteria.",
      "See a doctor for a urine test and targeted medicine.",
      "Seek urgent care if fever, back pain, or blood in urine."
    ],
    hiSteps: [
      "दिन भर में खूब साफ़ पानी पिएँ।",
      "पेशाब की जाँच कराकर डॉक्टर से सही दवा लें।",
      "बुखार, कमर दर्द या पेशाब में खून आए तो तुरंत डॉक्टर को दिखाएँ।"
    ],
    enDont: "Do NOT hold urine or self-start random antibiotics.",
    hiDont: "पेशाब न रोकें और बिना जाँच के एंटीबायोटिक न लें।"
  }
];

export const ALL_ASK_PROTOCOLS = [...GUIDES, ...EXTRA_PROTOCOLS];

/**
 * Generate structured, problem-specific offline guidance for any symptom query
 * when Tier 1 (Gemini Nano) and Tier 2 (Firebase AI) are unavailable.
 */
export function generateSymptomGuidance(query, forceHindi = false) {
  const q = (query || "").toLowerCase();
  const isHi = forceHindi || /[\u0900-\u097F]/.test(q);

  // 0. Check Greeting / Non-Medical Intent first so non-health queries never get a false prescription
  const intent = classifyQueryIntent(query);
  if (intent === "greeting") {
    return isHi
      ? "नमस्ते! मैं आरोग्य360 (Aarogya360) हूँ — आपका फ़र्स्ट-एड और प्राथमिक स्वास्थ्य सहायक।\n\nकृपया अपनी कोई भी स्वास्थ्य समस्या, चोट या लक्षण बताएँ (जैसे: बुखार, सिर दर्द, पेट गैस, जलना, कट, मोच, दस्त या साँप का काटना) — मैं आपको सही दवाई, साइड इफेक्ट्स, असर का समय और देखभाल के तरीके बताऊँगा।"
      : "Hello! I'm Aarogya360, your first-aid and OTC health guidance assistant.\n\nTell me any health problem, symptom, or injury (for example: fever, headache, stomach gas, burn, cut, toothache, or dog bite), and I will guide you with the right treatment, side effects, onset time, and care steps.";
  }

  if (intent === "off-topic") {
    return isHi
      ? `“${query}” से कोई स्वास्थ्य समस्या या बीमारी समझ नहीं आई।\n\nआरोग्य360 केवल फ़र्स्ट-एड, बीमारी के लक्षणों और प्राथमिक दवाई की सलाह के लिए है। कृपया अपना लक्षण लिखें (जैसे: बुखार, सिर दर्द, एसिडिटी, जलना, चोट या दस्त)।`
      : `Aarogya360 only answers health, symptom, first-aid, and OTC medicine questions — "${query}" doesn't appear to be a medical query.\n\nPlease describe a symptom or health problem (e.g., fever, burn, headache, stomach acidity, or loose motion).`;
  }

  // 1. Nausea / Vomiting
  if (/\b(vomit|vomiting|nausea|ulti|puking)\b|उल्टी|मतली|जी मिचलाना/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "मुँह में घुलने वाली Ondansetron 4mg (MD) या Domperidone 10mg (डॉक्टर/फार्मासिस्ट की सलाह से) + उल्टी रुकने के 20 मिनट बाद ORS (Electral) के छोटे घूँट।"
          : "Ondansetron 4mg (mouth-dissolving tablet) or Domperidone 10mg (pharmacist/doctor advised) + small sips of ORS (Electral) 20 minutes after vomiting stops.",
        sideEffects: isHi
          ? "हल्का सिरदर्द, कब्ज़ या हल्की सुस्ती हो सकती है।"
          : "Mild headache, constipation, or light fatigue.",
        onset: isHi
          ? "दवा 15–30 मिनट में उल्टी की भावना शांत करती है; ORS से 30–60 मिनट में पानी की कमी दूर होती है।"
          : "Suppresses nausea in 15–30 min; ORS restores hydration within 30–60 min.",
        afterDos: isHi
          ? ["उल्टी के तुरंत बाद पानी न गटगटाएँ — 20 मिनट रुककर 1-1 चम्मच ORS पिएँ", "आराम मिलने पर पतला माँड़, खिचड़ी या केला खाएँ"]
          : ["Wait 20 min after vomiting before taking small sips of ORS every 5 min", "Eat bland foods like khichdi, curd-rice, or banana once settled"],
        afterDonts: isHi
          ? ["एक साथ 1-2 गिलास पानी न पिएँ (दोबारा उल्टी होगी)", "दूध, तली-भुनी चीज़ें या कोल्ड ड्रिंक बिल्कुल न लें"]
          : ["Do NOT gulp large glasses of water at once (triggers vomiting)", "Do NOT drink milk, soda, or greasy fried food"]
      },
      isHi ? "उल्टी और जी मिचलाना (Nausea & Vomiting)" : "Nausea & Vomiting Relief",
      isHi
    );
  }

  // 2. Diarrhea / Loose Motion
  if (/\b(diarrhea|diarrhoea|loose motion|watery stool|dast|pet kharab|loose motions)\b|दस्त|लूज मोशन|पतले दस्त/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "1 लीटर साफ़ पानी में 1 पैकेट ORS (Electral) + दस्त में Zinc 20mg (10–14 दिन) + गंभीर पानी जैसे दस्त में डॉक्टर/फार्मासिस्ट की सलाह से Racecadotril 100mg।"
          : "ORS (Electral) — 1 packet in 1L clean water + Zinc 20mg daily + Racecadotril 100mg for acute watery diarrhea (pharmacist/doctor advised).",
        sideEffects: isHi
          ? "सही पानी में घुले ORS का कोई साइड इफेक्ट नहीं; खाली पेट Zinc लेने से हल्का जी मिचला सकता है।"
          : "ORS is completely safe when diluted correctly; Zinc on empty stomach can cause mild nausea.",
        onset: isHi
          ? "ORS 30–60 मिनट में कमज़ोरी रोकता है; दस्त आमतौर पर 24–48 घंटे में नियंत्रित हो जाते हैं।"
          : "Hydration improves in 30–60 min; acute diarrhea typically settles within 24–48 hours.",
        afterDos: isHi
          ? ["हर बार पतले शौच के बाद 1 गिलास ORS ज़रूर पिएँ", "दही, छाछ, चावल का माँड़ और केला लें"]
          : ["Drink 1 glass of ORS after every loose stool", "Eat curd, chaach, boiled rice, and bananas to replenish gut flora"],
        afterDonts: isHi
          ? ["बिना डॉक्टर पूछे Loperamide या कोई भी एंटीबायोटिक न लें", "दूध, कैफीन, तली चीज़ें या बाज़ार का खाना न खाएँ"]
          : ["Do NOT take Loperamide or random antibiotics without medical advice", "Do NOT consume dairy, caffeine, spicy or oily street food"]
      },
      isHi ? "दस्त और पेट खराबी (Loose Motion / Diarrhea)" : "Diarrhea & Loose Motion Care",
      isHi
    );
  }

  // 3. Acidity / Gas / GERD / Indigestion
  if (/\b(acidity|gas|heartburn|indigestion|bloating|badhazmi|acid reflux|belching|pet phoolna|jalan)\b|एसिडिटी|गैस|बदहजमी|सीने में जलन|पेट फूलना/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "तुरंत राहत के लिए 2 चम्मच एंटासिड जेल (Aluminium-Magnesium Hydroxide + Simethicone, जैसे Digene/Gelusil); लगातार जलन में खाली पेट Pantoprazole 40mg या Rabeprazole 20mg (डॉक्टर/फार्मासिस्ट सलाह से)।"
          : "Antacid liquid gel (Aluminium-Magnesium Hydroxide + Simethicone, e.g. Digene/Gelusil 2 tsp) for quick relief; Pantoprazole 40mg or Rabeprazole 20mg 30 min before food (pharmacist/doctor advised).",
        sideEffects: isHi
          ? "एंटासिड से हल्का खड़िया जैसा स्वाद, कब्ज़ या पतला मल हो सकता है; अन्य दवाओं से 2 घंटे का अंतर रखें।"
          : "Chalky taste; overuse can cause mild constipation or loose stool; separate from other medications by 2 hours.",
        onset: isHi
          ? "एंटासिड जेल 10–15 मिनट में सीने और पेट की जलन शांत करता है; Pantoprazole 1–2 घंटे में असर शुरू करता है।"
          : "Antacid gel relieves burning within 10–15 min; Pantoprazole takes 1–2 hours for systemic acid suppression.",
        afterDos: isHi
          ? ["दवा के बाद 30–45 मिनट सीधे बैठें और घूँट-घूँट गुनगुना पानी पिएँ", "हल्का, कम तेल-मसाले वाला खाना खाएँ और भोजन के 2 घंटे बाद ही सोएँ"]
          : ["Stay upright for 30–45 min after taking antacids and sip warm water", "Eat small bland meals and wait 2–3 hours after dinner before sleeping"],
        afterDonts: isHi
          ? ["Ibuprofen, Diclofenac या Aspirin जैसी दर्द की गोलियाँ न लें (ये पेट में अल्सर और जलन बढ़ाती हैं)", "चाय, कॉफ़ी, शराब या सिगरेट बिल्कुल न लें"]
          : ["Do NOT take Ibuprofen/Diclofenac/Aspirin (triggers stomach ulcer & severe burning)", "Do NOT drink tea, coffee, alcohol, or lie down flat right after meals"]
      },
      isHi ? "एसिडिटी, गैस व सीने में जलन" : "Acidity, Gas & Heartburn Relief",
      isHi
    );
  }

  // 4. Headache & Migraine
  if (/\b(headache|migraine|sar dard|sir dard|adhasisi|head pain)\b|सिर दर्द|सर दर्द|माइग्रेन|आधासीसी/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "सामान्य सिर दर्द: भोजन के बाद Paracetamol 500mg/650mg या Ibuprofen 400mg। माइग्रेन में: डॉक्टर की सलाह से Naproxen 250–500mg या Sumatriptan।"
          : "Tension headache: Paracetamol 500mg/650mg or Ibuprofen 400mg (after food). Migraine: Naproxen 250–500mg or Sumatriptan (doctor-prescribed).",
        sideEffects: isHi
          ? "खाली पेट Ibuprofen/Naproxen लेने से पेट में एसिडिटी/जलन हो सकती है।"
          : "NSAIDs on an empty stomach irritate the gastric lining and cause acidity.",
        onset: isHi
          ? "दवा 30–45 मिनट में असर शुरू करती है; 2–4 घंटे में दर्द पूरी तरह शांत हो जाता है।"
          : "Relief begins in 30–45 min; typically resolves in 2–4 hours.",
        afterDos: isHi
          ? ["1–2 गिलास पानी पिएँ और कम रोशनी वाले शांत कमरे में 30 मिनट आँखें बंद कर लेटें", "माथे पर ठंडे पानी की गीली पट्टी रखें"]
          : ["Drink 1–2 large glasses of water and rest in a dark, quiet room", "Apply a cool damp cloth or ice pack wrapped in a towel to forehead"],
        afterDonts: isHi
          ? ["खाली पेट दर्द की गोली न खाएँ", "हफ्ते में 2–3 दिन से ज़्यादा लगातार पेनकिलर न लें (दवा बंद करने पर रिबाउंड सिरदर्द होता है)"]
          : ["Do NOT take painkillers on an empty stomach", "Do NOT use painkillers >2–3 days per week (causes medication overuse rebound headache)"]
      },
      isHi ? "सिर दर्द और माइग्रेन (Headache & Migraine)" : "Headache & Migraine Care",
      isHi
    );
  }

  // 5. Fever & Chills
  if (/\b(fever|bukhar|tapman|chills|shivering|temperature|pyrexia|viral)\b|बुखार|तापमान|ठंड|कंपकंपी|वायरल/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "भोजन के बाद Paracetamol 500mg/650mg (हर 6 घंटे में ज़रूरत पर, 24 घंटे में अधिकतम 4 बार) + ORS व नारियल पानी।"
          : "Paracetamol 500mg or 650mg after food (every 6 hours as needed, max 4 doses in 24 hours) + plenty of ORS / fluids.",
        sideEffects: isHi
          ? "सामान्य मात्रा में बहुत सुरक्षित; अत्यधिक खुराक या दो बुखार की गोलियाँ मिलाने से लिवर को नुकसान हो सकता है।"
          : "Very safe at standard dosage; overdose or combining multiple cold/fever brands risks liver damage.",
        onset: isHi
          ? "30–45 मिनट में बुखार उतरना शुरू होता है (असर 4–6 घंटे रहता है); वायरल बुखार 2–4 दिन में ठीक होता है।"
          : "Begins lowering temperature in 30–45 min (lasts 4–6 hours); viral fevers settle in 2–4 days.",
        afterDos: isHi
          ? ["माथे, गर्दन और बगल पर गुनगुने पानी की गीली पट्टी करें", "खूब पानी, ORS और सूप पिएँ और आराम करें"]
          : ["Sponge forehead, neck, and underarms with lukewarm water (not ice)", "Stay hydrated with ORS, coconut water, or light soup and rest"],
        afterDonts: isHi
          ? ["डेंगू के शक में Ibuprofen, Aspirin या Diclofenac बिल्कुल न लें (खून बहने का खतरा रहता है)", "बच्चों या किशोरों को कभी Aspirin न दें"]
          : ["Do NOT take Ibuprofen, Aspirin, or Diclofenac if dengue is possible (bleeding risk)", "Never give Aspirin to children or teenagers"]
      },
      isHi ? "बुखार और कंपकंपी (Fever & Temperature)" : "Fever & Temperature Care",
      isHi
    );
  }

  // 6. Cough, Cold, Sore Throat & Congestion
  if (/\b(cough|khansi|cold|sardi|zukham|throat|gala|tonsil|sneezing|runny nose|congestion|balgam|phlegm)\b|खाँसी|खांसी|जुकाम|सर्दी|गला|टॉन्सिल|बलगम|छींक/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "छींक/नाक बहना: रात को Cetirizine 10mg या दिन में Fexofenadine 120mg। सूखी खाँसी: Dextromethorphan सिरप; बलगम वाली खाँसी: Ambroxol/Guaifenesin सिरप (डॉक्टर/फार्मासिस्ट सलाह से)। गले में दर्द: गुनगुने नमक-पानी गरारे + Paracetamol 500mg।"
          : "Runny nose/sneezing: Cetirizine 10mg (night) or Fexofenadine 120mg (day). Dry cough: Dextromethorphan syrup. Wet/chesty cough: Ambroxol/Guaifenesin syrup. Sore throat: Salt-water gargles + Paracetamol 500mg.",
        sideEffects: isHi
          ? "Cetirizine और खाँसी के सिरप से सुस्ती/नींद और मुँह सूखना हो सकता है।"
          : "Cetirizine and cough syrups can cause drowsiness, dizziness, and mild dry mouth.",
        onset: isHi
          ? "30–60 मिनट में छींक, नाक और खाँसी में राहत मिलती है; वायरल सर्दी 5–7 दिन में ठीक होती है।"
          : "Symptom relief starts within 30–60 min; common viral cold clears naturally in 5–7 days.",
        afterDos: isHi
          ? ["दिन में 3 बार गुनगुने नमक-पानी से गरारे करें और सादे पानी की भाप लें", "गुनगुना पानी, अदरक-तुलसी की चाय पिएँ"]
          : ["Gargle with warm salt water 3 times a day and inhale gentle plain water steam", "Drink warm fluids like ginger-tulsi tea and stay rested"],
        afterDonts: isHi
          ? ["Cetirizine या नींद वाली खाँसी की दवा लेकर गाड़ी या भारी मशीन न चलाएँ", "4 साल से छोटे बच्चों को बिना बाल-रोग विशेषज्ञ के खाँसी का सिरप न दें"]
          : ["Do NOT drive or operate heavy machinery after taking Cetirizine or cough syrups", "Do NOT give adult OTC cough syrups to children under 4 years"]
      },
      isHi ? "खाँसी, जुकाम व गले में दर्द" : "Cough, Cold & Sore Throat Relief",
      isHi
    );
  }

  // 7. Toothache & Gum Pain
  if (/\b(tooth|teeth|toothache|dant|daant|gums|cavity|masoode)\b|दाँत|दांत|मसूड़े|कैविटी/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "दर्द के लिए भोजन के बाद Ibuprofen 400mg (एसिडिटी हो तो Paracetamol 500mg) + रुई के फाहे से लौंग का तेल (Clove oil) दर्द वाले दाँत के गड्ढे में लगाएँ।"
          : "Ibuprofen 400mg after food (or Paracetamol 500mg if acidity-prone) + apply a drop of Clove Oil on a small cotton pellet directly to the cavity.",
        sideEffects: isHi
          ? "खाली पेट Ibuprofen से पेट में जलन हो सकती है; लौंग का तेल जीभ पर हल्का तीखा लगता है।"
          : "Ibuprofen on an empty stomach causes gastric acidity; clove oil has a strong temporary pungent taste.",
        onset: isHi
          ? "30–45 मिनट में दर्द कम होता है (असर 4–6 घंटे); स्थायी आराम के लिए डेंटिस्ट से इलाज ज़रूरी है।"
          : "Pain reduces in 30–45 min (lasts 4–6 hours); dental treatment is required for permanent cure.",
        afterDos: isHi
          ? ["गुनगुने नमक-पानी से मुँह में कुल्ला करें और गाल के बाहर कपड़े में बर्फ़ लपेटकर सिकाई करें", "जितनी जल्दी हो सके दंत चिकित्सक (Dentist) को दिखाएँ"]
          : ["Rinse mouth with warm salt water and apply cloth-wrapped ice on the outer cheek", "Schedule an in-person dental checkup promptly"],
        afterDonts: isHi
          ? ["मसूड़े पर सीधे एस्पिरिन की गोली न रखें (इससे मसूड़ा जलकर छाला बन जाता है)", "दर्द वाली तरफ़ से बहुत गर्म, ठंडा या कड़क खाना न चबाएँ"]
          : ["Do NOT place an aspirin tablet directly against the gum (causes severe chemical burns)", "Do NOT chew hot, cold, or hard foods on the painful side"]
      },
      isHi ? "दाँत दर्द और मसूड़ों की सूजन" : "Toothache & Gum Relief",
      isHi
    );
  }

  // 8. Skin Allergy, Itching, Ringworm, Hives
  if (/\b(itching|itch|rash|daad|ringworm|fungal|hives|khujli|chhipaki|skin allergy|ghamori)\b|खुजली|दाद|फंगल|चकत्ते|घमौरी|एलर्जी/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "दाद/फंगल संक्रमण: Clotrimazole 1% या Terbinafine क्रीम (दिन में 2 बार, 2–4 हफ्ते)। एलर्जी/घमौरी की खुजली: Calamine लोशन लगाएँ + Cetirizine 10mg (रात) या Fexofenadine 120mg (दिन)।"
          : "Fungal Ringworm (Daad): Clotrimazole 1% or Terbinafine cream (2x daily for 2–4 weeks). Heat rash / allergy hives: Calamine lotion locally + Cetirizine 10mg (night) or Fexofenadine 120mg (day).",
        sideEffects: isHi
          ? "Cetirizine से नींद/सुस्ती आ सकती है; कटी त्वचा पर क्रीम से हल्की चुभन हो सकती है।"
          : "Cetirizine causes drowsiness and dry mouth; mild tingling if applied to scratched raw skin.",
        onset: isHi
          ? "Calamine 10–15 मिनट में ठंडक देता है; एंटीहिस्टामाइन 30–60 मिनट में खुजली शांत करता है; दाद ठीक होने में 2–4 हफ्ते लगते हैं।"
          : "Calamine soothes within 10–15 min; antihistamine reduces hives in 30–60 min; fungal infection requires 2–4 weeks of continuous cream.",
        afterDos: isHi
          ? ["संक्रमित हिस्से को साफ़ और सूखा रखें, ढीले सूती कपड़े पहनें", "तौलिए और कपड़े गर्म पानी में अलग धोएँ"]
          : ["Keep skin dry, clean, and wear loose breathable cotton clothing", "Wash personal towels and clothes separately in warm water"],
        afterDonts: isHi
          ? ["दाद पर Betnovate, Panderm या Quadriderm जैसी स्टेरॉयड क्रीम बिल्कुल न लगाएँ (ये फंगस को और भड़काती हैं)", "नाखूनों से ज़ोर-ज़ोर से न खरोंचें"]
          : ["Do NOT apply steroid combination creams (Betnovate/Panderm/Quadriderm) on ringworm (worsens fungal spread)", "Do NOT scratch aggressively with fingernails"]
      },
      isHi ? "त्वचा की खुजली, दाद व एलर्जी" : "Skin Itching, Allergy & Ringworm",
      isHi
    );
  }

  // 9. Eye Irritation / Redness / Pain
  if (/\b(eye|eyes|aankh|conjunctivitis|stye|aankh lal|aankh dard)\b|आँख|आंख|नेत्र|गुहेरी|आँख में जलन/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "15 मिनट साफ़ पानी या स्टराइल नॉर्मल सेलाइन से धोएँ; हल्की जलन में लुब्रिकेटिंग आई-ड्रॉप (Carboxymethylcellulose 0.5%); इन्फेक्शन में डॉक्टर की सलाह से Moxifloxacin 0.5%।"
          : "Flush eye with clean water or sterile Normal Saline (0.9%) for 15 min; preservative-free Lubricating Drops (Carboxymethylcellulose 0.5%) for irritation; antibiotic drops ONLY if prescribed by an eye specialist.",
        sideEffects: isHi
          ? "हल्का पानी या अस्थायी धुंधलापन; बिना डॉक्टर स्टेरॉयड ड्रॉप डालना आँखों के लिए खतरनाक है।"
          : "Brief blurring; unprescribed steroid eye drops risk severe corneal damage and glaucoma.",
        onset: isHi
          ? "धोने से 5–10 मिनट में धूल/कचरे से राहत मिलती है; कंजंक्टिवाइटिस ठीक होने में 4–7 दिन लगते हैं।"
          : "Flushing clears dust in 5–10 min; conjunctivitis clears in 4–7 days under medical care.",
        afterDos: isHi
          ? ["साफ़ पानी के छींटे हल्के हाथ से मारें या आँखों को साफ़ पानी में झपकाएँ", "तेज़ दर्द या रोशनी से परेशानी हो तो नेत्र विशेषज्ञ (Eye Doctor) को दिखाएँ"]
          : ["Blink gently under clean running water; wear sunglasses outdoors to ease glare", "Consult an ophthalmologist if severe pain, redness, or discharge continues"],
        afterDonts: isHi
          ? ["आँखों को हाथों से बिल्कुल न रगड़ें", "गुलाबजल, शहद, दूध या बिना पर्चे की स्टेरॉयड आई-ड्रॉप न डालें"]
          : ["Do NOT rub your eyes with hands", "Do NOT instill rosewater, honey, milk, or unprescribed steroid drops"]
      },
      isHi ? "आँखों में जलन, लालिमा व दर्द" : "Eye Irritation & Redness Care",
      isHi
    );
  }

  // 10. Ear Pain & Blockage
  if (/\b(ear|ears|earache|kaan|kan|ear pain|kaan dard)\b|कान|कान दर्द|कान बहना/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "दर्द के लिए भोजन के बाद Paracetamol 500mg या Ibuprofen 400mg; कान की कोई भी ड्रॉप केवल डॉक्टर द्वारा पर्दा जाँचने के बाद ही डालें।"
          : "Oral Paracetamol 500mg or Ibuprofen 400mg after food for pain; ear drops ONLY after an ENT doctor checks if the eardrum is intact.",
        sideEffects: isHi
          ? "पर्दे में छेद होने पर बिना सलाह की ड्रॉप से सुनने की शक्ति को नुकसान हो सकता है।"
          : "Instilling drops through a ruptured eardrum can cause permanent hearing impairment.",
        onset: isHi
          ? "दर्द निवारक गोली 30–45 मिनट में दर्द शांत करती है।"
          : "Oral painkiller eases discomfort within 30–45 min.",
        afterDos: isHi
          ? ["सीधे बैठकर कान के बाहर हल्का गुनगुना सूखा कपड़ा 10–15 मिनट रखें", "नहाते समय कान को सूखा रखें और डॉक्टर को दिखाएँ"]
          : ["Hold a warm dry towel outside the ear for 10–15 min; keep ear canal dry while bathing", "See an ENT doctor if fluid, pus, or hearing loss occurs"],
        afterDonts: isHi
          ? ["कान में गरम तेल, लहसुन, प्याज का रस या पानी न डालें", "कान के अंदर ईयरबड, तीली या पिन बिल्कुल न डालें"]
          : ["Do NOT pour hot oil, garlic juice, or water into the ear canal", "Do NOT insert cotton buds, pins, or matchsticks inside the ear"]
      },
      isHi ? "कान में दर्द (Earache & Ear Care)" : "Earache & Ear Care",
      isHi
    );
  }

  // 11. Period Pain & Menstrual Cramps
  if (/\b(period|periods|menstrual|cramps|mahavari|menses|dysmenorrhea)\b|पीरियड|माहवारी|मासिक धर्म|पीरियड्स दर्द/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "भोजन के बाद Mefenamic Acid 250–500mg (या डॉक्टर/फार्मासिस्ट की सलाह से Mefenamic Acid + Dicyclomine, जैसे Meftal-Spas)।"
          : "Mefenamic Acid 250–500mg or Mefenamic Acid + Dicyclomine (e.g. Meftal-Spas, pharmacist/doctor advised) after food.",
        sideEffects: isHi
          ? "हल्की मतली, पेट में भारीपन या मुँह सूखना हो सकता है।"
          : "Mild nausea, gastric irritation, or dry mouth.",
        onset: isHi
          ? "दवा 30–45 मिनट में ऐंठन और दर्द कम करती है (असर 6–8 घंटे रहता है)।"
          : "Begins easing uterine spasms within 30–45 min (lasts 6–8 hours).",
        afterDos: isHi
          ? ["पेट के निचले हिस्से पर गर्म पानी की थैली (Hot water bottle) से 15–20 मिनट सिकाई करें", "गुनगुना पानी, अदरक की चाय पिएँ और आराम करें"]
          : ["Apply a hot water bottle or heating pad to the lower abdomen for 15–20 min", "Sip warm water, ginger/chamomile tea, and rest comfortably"],
        afterDonts: isHi
          ? ["खाली पेट गोली न लें", "अत्यधिक रक्तस्राव, चक्कर या बेहोशी को नज़रअंदाज़ न करें (डॉक्टर से मिलें)"]
          : ["Do NOT take painkillers on an empty stomach", "Do NOT ignore excessively heavy bleeding, severe weakness, or fainting"]
      },
      isHi ? "माहवारी का दर्द और ऐंठन (Period Pain & Cramps)" : "Period Pain & Cramps Relief",
      isHi
    );
  }

  // 12. Constipation & Piles
  if (/\b(constipation|kabz|piles|bawasir|hard stool|pet saaf)\b|कब्ज|कब्ज़|बवासीर|पेट साफ/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "रात को 1 बड़े गिलास गुनगुने पानी में 1–2 चम्मच ईसबगोल (Isabgol / Psyllium husk); हठी कब्ज़ में डॉक्टर/फार्मासिस्ट की सलाह से 15–30 मिली Lactulose सिरप।"
          : "Isabgol (Psyllium husk 1–2 tsp stirred in a full glass of warm water at bedtime); for stubborn constipation, Lactulose syrup 15–30 ml (pharmacist/doctor advised).",
        sideEffects: isHi
          ? "शुरुआत में पेट में हल्की गैस लग सकती है; कम पानी के साथ ईसबगोल लेने से आँतों में रुकावट हो सकती है।"
          : "Mild bloating or gas initially; taking psyllium husk without adequate water can worsen blockage.",
        onset: isHi
          ? "ईसबगोल 12–24 घंटे में और Lactulose 24–48 घंटे में पेट साफ़ करता है।"
          : "Isabgol produces gentle bowel movement in 12–24 hours; Lactulose works in 24–48 hours.",
        afterDos: isHi
          ? ["ईसबगोल पीने के तुरंत बाद 1 गिलास सादा पानी और पिएँ और दिन में 2.5–3 लीटर पानी लें", "पपीता, अमरूद, हरी सब्ज़ियाँ खाएँ और रोज़ 20 मिनट टहलें"]
          : ["Drink an additional glass of plain water immediately after Isabgol; consume 2.5–3L water daily", "Eat high-fibre foods (papaya, guava, green vegetables, oats) and walk daily"],
        afterDonts: isHi
          ? ["सूखा ईसबगोल कम पानी के साथ कभी न निगलें", "शौच के समय बहुत ज़ोर न लगाएँ (इससे बवासीर का खतरा बढ़ता है)"]
          : ["Never swallow dry Isabgol powder without sufficient water", "Do NOT strain forcefully during bowel movements"]
      },
      isHi ? "कब्ज़ और पेट साफ़ न होना" : "Constipation & Bowel Relief",
      isHi
    );
  }

  // 13. Sprains, Moch, Joint & Muscle Pain
  if (/\b(sprain|moch|ligament|twist|joint pain|knee pain|ankle|sujan|swelling|muscle pain)\b|मोच|जोड़ों में दर्द|घुटने में दर्द|मांसपेशी दर्द|सूजन/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "बिना कटी त्वचा पर Diclofenac/Ketoprofen जेल लगाएँ + भोजन के बाद Paracetamol 500mg या Ibuprofen 400mg (एसिडिटी न होने पर)।"
          : "Topical Diclofenac or Ketoprofen gel on unbroken skin + Paracetamol 500mg or Ibuprofen 400mg after food.",
        sideEffects: isHi
          ? "जेल को कसी पट्टी से ढकने पर त्वचा लाल हो सकती है; खाली पेट दर्द की गोली से एसिडिटी होती है।"
          : "Topical gel may cause mild redness if tightly occluded; oral NSAIDs cause stomach upset if taken empty stomach.",
        onset: isHi
          ? "30–60 मिनट में दर्द कम होता है; R.I.C.E. विधि से हल्की मोच 5–10 दिन में ठीक होती है।"
          : "Pain reduces in 30–60 min; mild sprains recover in 5–10 days with R.I.C.E.",
        afterDos: isHi
          ? ["R.I.C.E.: आराम (Rest), बर्फ़ से 15 मिनट सिकाई (Ice), हल्की क्रेप पट्टी (Compression), तकिये पर पैर ऊपर उठाना (Elevation)", "पैर पर वज़न न दिया जाए तो एक्स-रे कराएँ"]
          : ["Practice R.I.C.E.: Rest limb, Ice wrapped in cloth 15 min every 3 hours, light Crepe bandage, Elevate on pillows", "Get an X-ray if unable to bear weight or bone is tender"],
        afterDonts: isHi
          ? ["ताज़ी मोच पर पहले 48 घंटे गर्म सिकाई या मालिश बिल्कुल न करें (सूजन बढ़ जाती है)", "क्रेप पट्टी इतनी न कसें कि उँगलियाँ नीली या सुन्न पड़ें"]
          : ["Do NOT apply hot balms, heat packs, or violent massage in first 48 hours", "Do NOT wrap crepe bandage so tight that toes or fingers turn pale or numb"]
      },
      isHi ? "मोच, सूजन व जोड़ों का दर्द" : "Sprains, Moch & Joint Care",
      isHi
    );
  }

  // 14. Minor Cuts, Scrapes & Bleeding
  if (/\b(cut|minor cut|wound|bleeding|scratch|ghav|chot|khoon)\b|कटा|घाव|चोट|खून बहना|खरोंच/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "साफ़ पानी और हल्के साबुन से धोएँ, खून रुकने पर Povidone-Iodine (Betadine 5%) मलहम लगाएँ और स्टराइल पट्टी बाँधें।"
          : "Wash with clean water and mild soap; once bleeding stops, apply Povidone-Iodine (Betadine 5%) ointment + sterile non-stick dressing.",
        sideEffects: isHi
          ? "लगाने पर हल्की जलन हो सकती है (आयोडीन एलर्जी में न लगाएँ)।"
          : "Mild brief stinging upon application; avoid if iodine-allergic.",
        onset: isHi
          ? "लगातार दबाव रखने से 5–10 मिनट में खून रुक जाता है; छोटा घाव 4–7 दिन में भरता है।"
          : "Firm direct pressure halts bleeding in 5–10 min; minor superficial cuts heal in 4–7 days.",
        afterDos: isHi
          ? ["साफ़ कपड़े से 5 मिनट लगातार ज़ोर से दबाकर खून रोकें", "गंदी या जंग लगी चीज़ से कटा हो तो 24–48 घंटे में टिटनेस (TT) का टीका लगवाएँ"]
          : ["Apply firm continuous pressure with a clean cloth for 5 minutes", "Get a Tetanus (TT) booster within 24–48 hours if caused by rusty or soil-contaminated objects"],
        afterDonts: isHi
          ? ["घाव में हल्दी, मिट्टी, गोबर, राख या टूथपेस्ट बिल्कुल न भरें", "खून से भीगे पहले कपड़े को न हटाएँ — उसके ऊपर और कपड़ा रखें"]
          : ["Do NOT put turmeric, mud, ash, or toothpaste inside wounds", "Do NOT remove the first blood-soaked cloth — layer clean pads on top"]
      },
      isHi ? "घाव, कट और खून का बहना" : "Minor Cuts, Wounds & Bleeding",
      isHi
    );
  }

  // 15. Burns & Scalds
  if (/\b(burn|burns|scald|blister|jal gaya|jalna|aag)\b|जल गया|जलन|आग|छाला/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "पहले 20 मिनट तक नल के सादे बहते पानी से ठंडा करें; फिर Silver Sulfadiazine 1% क्रीम लगाएँ + दर्द के लिए खाने के बाद Paracetamol 500mg।"
          : "Cool under running tap water for 20 minutes first; then apply Silver Sulfadiazine 1% cream + Paracetamol 500mg after food for pain.",
        sideEffects: isHi
          ? "क्रीम से हल्की चुभन हो सकती है (सल्फा दवा की एलर्जी में न लगाएँ)।"
          : "Mild stinging; avoid Silver Sulfadiazine if allergic to sulfa medications.",
        onset: isHi
          ? "ठंडा पानी तुरंत अंदरूनी ऊतकों को जलने से रोकता है; दर्द की दवा 30–45 मिनट में आराम देती है।"
          : "Cool water stops heat progression immediately; painkiller eases pain in 30–45 min.",
        afterDos: isHi
          ? ["20 मिनट तक लगातार ठंडा पानी डालते रहें", "साफ़ क्लिंग फ़िल्म या बिना रेशे वाली सूखी पट्टी से ढीला ढकें"]
          : ["Keep running cool tap water over the burn for full 20 minutes", "Cover loosely with sterile non-stick dressing or clean cling film"],
        afterDonts: isHi
          ? ["टूथपेस्ट, हल्दी, घी, मक्खन, स्याही या बर्फ़ बिल्कुल न लगाएँ", "जले हुए छालों को न फोड़ें और चिपके कपड़े को ज़बरदस्ती न खींचें"]
          : ["Do NOT apply toothpaste, turmeric, ghee, butter, ink, or ice directly", "Do NOT burst blisters or pull off clothing stuck to the burn"]
      },
      isHi ? "आग या गरम पानी से जलना (Burns & Scalds)" : "Burns & Scalds Care",
      isHi
    );
  }

  // 16. High BP, Low BP & Fainting / Dizziness
  if (/\b(bp|blood pressure|high bp|low bp|chakkar|dizziness|fainting|behoshi)\b|बीपी|ब्लड प्रेशर|चक्कर|बेहोशी/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "लो बीपी/चक्कर: होश में होने पर ORS या नमक-नींबू पानी पिएँ। हाई बीपी: शांत बैठें, केवल डॉक्टर द्वारा दी गई नियमित बीपी दवा लें (अपने मन से कोई अतिरिक्त गोली न खाएँ)।"
          : "Low BP / Dizziness: Sip ORS or salted lemon water if fully alert. High BP: Sit quietly, take ONLY regular doctor-prescribed BP medication (never self-administer extra pills).",
        sideEffects: isHi
          ? "अपने मन से बीपी की दोहरी गोली लेने से बीपी अचानक बहुत नीचे गिरकर जानलेवा हो सकता है।"
          : "Taking unprescribed or double BP pills can cause dangerous sudden hypotension.",
        onset: isHi
          ? "पैर ऊपर उठाकर लेटने और ORS से लो बीपी 15–30 मिनट में सुधरता है; हाई बीपी में सीने में दर्द या बोलने में लड़खड़ाहट हो तो तुरंत 112 बुलाएँ।"
          : "Elevating legs and hydration restores low BP in 15–30 min; emergency high BP with chest pain or facial drooping requires 112 immediately.",
        afterDos: isHi
          ? ["चक्कर आने पर सपाट लेटकर दोनों पैरों के नीचे तकिया रखकर 15 मिनट ऊपर उठाएँ", "डिजिटल बीपी मशीन से रीडिंग नोट करें"]
          : ["Lie flat and elevate legs on pillows for 15 minutes to restore cerebral blood flow", "Record BP readings and check FAST stroke signs (Face, Arm, Speech)"],
        afterDonts: isHi
          ? ["चक्कर आने पर अचानक तेज़ी से खड़े न हों", "बेहोश या भ्रमित व्यक्ति के मुँह में पानी या गोली न डालें"]
          : ["Do NOT stand up abruptly after dizzy spells", "Do NOT force water or pills into an unconscious or confused person"]
      },
      isHi ? "ब्लड प्रेशर (BP) व चक्कर / बेहोशी" : "Blood Pressure & Dizziness Care",
      isHi
    );
  }

  // 17. Low Sugar / Diabetes
  if (/\b(sugar|low sugar|hypoglycemia|diabetes|madhumeh|shakkar)\b|शुगर|लो शुगर|डायबिटीज|मधुमेह/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "पूरे होश में हों तो तुरंत 15–20 ग्राम मीठा: 1 गिलास पानी में 3–4 चम्मच चीनी/ग्लूकोज़ पाउडर या आधा गिलास फलों का जूस।"
          : "If conscious: 15–20g fast-acting sugar (3–4 tsp sugar in water, Glucose-D, or half glass fruit juice).",
        sideEffects: isHi
          ? "बाद में शुगर थोड़ी बढ़ सकती है — 15 मिनट बाद दोबारा ग्लूकोमीटर से जाँच करें।"
          : "Blood sugar may rise temporarily — recheck in 15 minutes with a glucometer.",
        onset: isHi
          ? "10–15 मिनट में पसीना, कंपकंपी और कमज़ोरी में सुधार आने लगता है।"
          : "Sweating, shaking, and dizziness begin improving within 10–15 minutes.",
        afterDos: isHi
          ? ["15 मिनट बाद फिर शुगर नापें; ठीक होने पर रोटी, दाल या बिस्किट जैसा हल्का खाना खाएँ", "बेहोश होने पर तुरंत IV ग्लूकोज़ के लिए 112 बुलाएँ"]
          : ["Recheck blood sugar in 15 minutes; once normal, eat a light meal (roti, dal, biscuit)", "If unconscious, call 112 immediately for emergency IV Dextrose"],
        afterDonts: isHi
          ? ["लो शुगर में इंसुलिन की सुई या डायबिटीज़ की गोली बिल्कुल न लें", "बेहोश व्यक्ति के मुँह में शरबत या पानी न डालें"]
          : ["Do NOT take insulin or diabetes tablets during low blood sugar episodes", "Do NOT pour liquids into an unconscious person's mouth"]
      },
      isHi ? "लो शुगर (Hypoglycemia / Low Sugar)" : "Low Blood Sugar (Hypoglycemia) Care",
      isHi
    );
  }

  // 18. Insomnia, Sleeplessness, Stress & Anxiety
  if (/\b(insomnia|sleep|sleepless|stress|anxiety|panic|tension|neend|bechaini|ghabrahat)\b|नींद|अनिद्रा|तनाव|घबराहट|बेचैनी/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "नींद या तनाव में अपने मन से नींद की गोलियाँ (Sedatives) बिल्कुल न लें। घबराहट/कमज़ोरी में सादा पानी पिएँ; लगातार अनिद्रा के लिए डॉक्टर की सलाह से ही Melatonin 3mg या सही जांच कराएँ।"
          : "Do NOT self-medicate with sleeping pills or sedatives. Practice slow breathing; only a doctor can advise Melatonin 3mg or targeted therapy for chronic insomnia/anxiety.",
        sideEffects: isHi
          ? "बिना सलाह की नींद की गोलियाँ आदत डालती हैं और अगले दिन चक्कर/सुस्ती लाती हैं।"
          : "Unprescribed sedatives cause dependency, daytime drowsiness, and slowed breathing.",
        onset: isHi
          ? "4-7-8 गहरी साँस (4 सेकंड साँस अंदर, 7 रोकें, 8 बाहर) 5–10 मिनट में धड़कन और घबराहट शांत करती है।"
          : "Deep box breathing / 4-7-8 breathing calms acute panic/heart rate within 5–10 minutes.",
        afterDos: isHi
          ? ["सोने से 1 घंटा पहले मोबाइल/स्क्रीन बंद करें और कमरा ठंडा व अँधेरा रखें", "रोज़ तय समय पर सोएँ और हल्का गुनगुना दूध या कैमोमाइल चाय लें"]
          : ["Turn off phones/screens 1 hour before bed in a cool dark room", "Keep a fixed sleep schedule and try warm water or chamomile tea"],
        afterDonts: isHi
          ? ["शाम 4 बजे के बाद चाय, कॉफ़ी या एनर्जी ड्रिंक न पिएँ", "बिना डॉक्टरी पर्चे के Alprazolam/Clonazepam जैसी गोलियाँ न खाएँ"]
          : ["Avoid tea, coffee, or energy drinks after 4 PM", "Never take unprescribed sleeping tablets or anxiety sedatives"]
      },
      isHi ? "नींद न आना, तनाव व घबराहट" : "Sleep, Stress & Anxiety Care",
      isHi
    );
  }

  // 19. Skin Boils, Abscess, Pimples, Pus
  if (/\b(boil|abscess|pimple|acne|pus|phoda|phunsi|mawad|furuncle)\b|फोड़ा|फुंसी|मवाद|पिंपल/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "साधारण फुंसी/फोड़े पर गुनगुने नमक-पानी की सिकाई के बाद Mupirocin 2% या Fusidic Acid मलहम लगाएँ (फ़ार्मासिस्ट/डॉक्टर सलाह से)। दर्द/बुखार होने पर Paracetamol 500mg; बड़े मवाद वाले फोड़े में डॉक्टर से पट्टी व एंटीबायोटिक ज़रूरी है।"
          : "Clean gently, apply warm compress, and use Mupirocin 2% or Fusidic Acid ointment locally (pharmacist/doctor advised); Paracetamol 500mg for pain. Deep boils with pus or fever need a doctor's exam/oral antibiotics.",
        sideEffects: isHi
          ? "हल्की जलन या खुजली हो सकती है; बिना जाँच स्टेरॉयड क्रीम से संक्रमण फैलता है।"
          : "Occasional mild local stinging; steroid creams worsen bacterial skin infections.",
        onset: isHi
          ? "गुनगुनी सिकाई 15–20 मिनट में दर्द कम करती है; छोटे फोड़े 4–7 दिन में बैठ या पक जाते हैं।"
          : "Warm compresses ease throbbing pain in 15–20 min; minor boils resolve in 4–7 days.",
        afterDos: isHi
          ? ["दिन में 3 बार साफ़ गुनगुने नम तौलिये से 10–15 मिनट सिकाई करें", "क्रीम लगाने के पहले व बाद साबुन से हाथ धोएँ"]
          : ["Apply a clean warm damp cloth compress 3x/day for 10–15 min", "Wash hands thoroughly with soap before and after touching the area"],
        afterDonts: isHi
          ? ["फोड़े या पिंपल को नाखून से दबाकर फोड़ने की कोशिश न करें (इन्फेक्शन अंदर फैलता है)", "Betnovate जैसी स्टेरॉयड क्रीम न लगाएँ"]
          : ["Do NOT squeeze, pop, or prick the boil (pushes infection deeper into tissue)", "Do NOT apply steroid creams on bacterial boils"]
      },
      isHi ? "फोड़ा, फुंसी व त्वचा संक्रमण" : "Skin Boil, Abscess & Pimple Care",
      isHi
    );
  }

  // 20. Weakness, Fatigue, Anemia, Vitamin Deficiency
  if (/\b(anemia|anaemia|hemoglobin|hb|vitamin|calcium|iron|deficiency|weakness|weak|fatigue|kamzori|thakan|khoon ki kami)\b|खून की कमी|हीमोग्लोबिन|विटामिन|कैल्शियम|कमज़ोरी|कमजोरी|थकान/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "तुरंत कमज़ोरी/थकान में ORS या नींबू-शक्कर पानी; खून की कमी (Anemia) या विटामिन की कमी के लिए पहले CBC/Vitamin D/B12 जाँच के बाद डॉक्टर की सलाह से Iron-Folic Acid, B-Complex या Vitamin D3 लें।"
          : "For sudden tiredness/dehydration: ORS or lemon-electrolyte water. For anemia or vitamin deficiency: confirm via CBC / Vitamin D / B12 blood test before taking Iron + Folic Acid, B-Complex, or Vitamin D3 supplements.",
        sideEffects: isHi
          ? "Iron की गोली से मल काला आना और हल्का कब्ज़/मतली सामान्य है।"
          : "Iron supplements commonly cause dark stools and mild constipation or gastric upset.",
        onset: isHi
          ? "ORS 30–60 मिनट में ऊर्जा लौटाता है; आयरन/विटामिन सप्लीमेंट्स को स्तर बढ़ाने में 3–6 हफ्ते लगते हैं।"
          : "ORS restores acute fatigue in 30–60 min; iron/vitamin levels improve over 3–6 weeks.",
        afterDos: isHi
          ? ["आयरन की गोली के साथ विटामिन-C (नींबू/आँवला) लें ताकि शरीर अच्छे से सोख सके", "हरी सब्ज़ियाँ, दाल, चना, अंडा/पनीर और गुड़ खाएँ"]
          : ["Take Iron tablets with citrus/Vitamin C (lemon/amla) for better absorption", "Eat iron- & protein-rich foods (spinach, lentils, chana, dates, paneer/eggs)"],
        afterDonts: isHi
          ? ["आयरन की गोली के तुरंत पहले या बाद में चाय, कॉफ़ी या दूध न पिएँ (अवशोषण रुकता है)", "बिना जाँच हाई-डोज़ इंजेक्शन या सप्लीमेंट्स न लें"]
          : ["Do NOT take tea, coffee, or milk within 1–2 hours of Iron tablets (blocks absorption)", "Do NOT take high-dose Vitamin D injections without blood levels"]
      },
      isHi ? "कमज़ोरी, थकान व खून/विटामिन की कमी" : "Weakness, Fatigue & Nutrient Deficiency",
      isHi
    );
  }

  // 21. Jaundice, Liver, Kidney Stone, Typhoid
  if (/\b(jaundice|piliya|hepatitis|liver|kidney|stone|pathri|typhoid|motijhara)\b|पीलिया|लिवर|किडनी|पथरी|टाइफाइड|मोतीझरा/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "पीलिया (Jaundice) या टाइफाइड में अपने मन से दर्द/बुखार की दवाएँ (खासकर NSAIDs या जड़ी-बूटी) बिल्कुल न लें — पहले LFT/Widal/Ultrasound जाँच कराकर डॉक्टर की दवा लें। हल्के बुखार व कमज़ोरी में ORS व सादा पानी पिएँ।"
          : "Avoid self-medicating with painkillers, herbal tonics, or leftover antibiotics for jaundice, typhoid, or kidney stone pain — get blood/urine/ultrasound evaluation by a doctor. Sip ORS and plenty of clean water unless swelling/doctor restricts fluids.",
        sideEffects: isHi
          ? "पीलिया में ज़्यादा Paracetamol या दर्द की गोलियाँ लिवर को गंभीर नुकसान पहुँचा सकती हैं।"
          : "Painkillers and excessive Paracetamol can worsen liver inflammation in jaundice, or strain kidneys in renal colic.",
        onset: isHi
          ? "सही जाँच व डॉक्टर के इलाज से पथरी, टाइफाइड और पीलिया सुरक्षित रूप से नियंत्रित होते हैं।"
          : "Doctor-guided diagnosis (ultrasound/LFT/typhoid test) provides targeted treatment immediately.",
        afterDos: isHi
          ? ["खूब उबला/फ़िल्टर किया हुआ पानी, नारियल पानी और हल्का सादा खाना (दलिया, मूँग दाल) लें", "तुरंत नज़दीकी डॉक्टर से खून और पेशाब की जाँच कराएँ"]
          : ["Drink clean boiled/filtered water, coconut water, and eat fat-free light meals", "See a physician promptly for LFT, CBC, Widal, or ultrasound tests"],
        afterDonts: isHi
          ? ["पीलिया में देसी काढ़ा, गन्ने का अस्वच्छ रस या झाड़-फूँक पर समय न गँवाएँ", "तेज़ दर्द, लगातार उल्टी या पेशाब रुकने पर देर न करें (अस्पताल जाएँ)"]
          : ["Do NOT take unverified herbal concoctions or unhygienic street juices for jaundice", "Do NOT delay hospital care if severe flank pain, fever, or vomiting occurs"]
      },
      isHi ? "पीलिया, पथरी या टाइफाइड सावधानी" : "Liver, Kidney Stone & Typhoid Care",
      isHi
    );
  }

  // 22. Chest Pain, Breathing Difficulty, Asthma
  if (/\b(chest pain|heart attack|asthma|dama|wheezing|breathless|saans|inhaler|angina)\b|सीने में दर्द|दिल|साँस|अस्थमा|दमा/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "यदि पहले से डॉक्टर ने अस्थमा के लिए Salbutamol / Levosalbutamol रेस्क्यू इनहेलर दिया है तो 1–2 पफ़ लें। सीने में दबाव, पसीना या भारी दर्द होने पर तुरंत 112 बुलाएँ (डॉक्टर/हेल्पलाइन कहें व एलर्जी न हो तो Aspirin 300mg चबाएँ)।"
          : "If diagnosed with asthma, use your prescribed Salbutamol / Levosalbutamol rescue inhaler (1–2 puffs). If sudden chest pressure, sweating, or breathlessness occurs, call 112 immediately (only chew Aspirin 300mg if doctor/helpline permits and no allergy).",
        sideEffects: isHi
          ? "इनहेलर से हल्की कंपकंपी हो सकती है; सीने के दर्द में समय गँवाना जानलेवा हो सकता है।"
          : "Rescue inhalers cause temporary mild tremor; Aspirin thins blood — emergency triage comes first.",
        onset: isHi
          ? "इनहेलर 5–10 मिनट में साँस की नली खोलता है; सीने का दर्द 15 मिनट से ज़्यादा हो तो 112 तुरंत बुलाएँ।"
          : "Inhaler acts within 5–10 min; any chest pain or shortness of breath lasting >5–10 min requires 112.",
        afterDos: isHi
          ? ["सीधे आराम से बैठें (लेटें नहीं) और तंग कपड़े ढीले करें", "तुरंत 112 या नज़दीकी आपातकालीन अस्पताल पहुँचें"]
          : ["Sit upright calmly (do not lie flat) and loosen tight collar clothing", "Reach the nearest emergency hospital via 112 ambulance — do not drive yourself"],
        afterDonts: isHi
          ? ["सीने में दर्द या साँस फूलने को सिर्फ़ 'गैस' समझकर नज़रअंदाज़ न करें", "खुद गाड़ी चलाकर अस्पताल न जाएँ"]
          : ["Do NOT assume sudden chest pressure is just gas/acidity", "Do NOT walk around or drive yourself during acute chest pain"]
      },
      isHi ? "साँस फूलना व सीने में दर्द (आपात जाँच)" : "Breathing & Chest Emergency Care",
      isHi
    );
  }

  // 23. Loss of Appetite & Poor Digestion (bhook nhi lagna)
  if (/\b(bhook|bhookh|bhukh|bhookha|appetite|hunger|hazam|pachna|pachan|anorexia)\b|भूख|अपच|खाने का मन/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "भूख न लगने व अपच के लिए डॉक्टर/फार्मासिस्ट की सलाह से डाइजेस्टिव एंजाइम सिरप (जैसे Alpha-Amylase + Pepsin — Aristozyme/Vitazyme) या Vitamin B-Complex; यदि 1 हफ्ते से ज़्यादा रहे तो लिवर (LFT), पेट के कीड़े (Deworming) व थायरॉइड की जाँच कराएँ।"
          : "Digestive enzyme syrup (Alpha-Amylase + Pepsin, e.g. Aristozyme/Vitazyme) or Vitamin B-Complex after confirming with a doctor/pharmacist; if persistent >1 week, consult a doctor to check for liver (LFT), thyroid, acidity, or intestinal worms (Albendazole deworming).",
        sideEffects: isHi
          ? "बिना सलाह के भूख बढ़ाने वाली स्टेरॉयड गोलियाँ (जैसे Cyproheptadine + Dexamethasone) सूजन, शुगर और लिवर को भारी नुकसान करती हैं।"
          : "Overuse of enzyme syrups has minimal effects, but unprescribed appetite-stimulant steroids (like Dexamethasone mixes) harm liver, bones, and blood sugar.",
        onset: isHi
          ? "एंजाइम सिरप और हल्के भोजन से 2–3 दिनों में पाचन सुधरने लगता है; असली कारण के इलाज से 1–2 हफ्ते में भूख लौटती है।"
          : "Digestive support eases fullness within 2–3 days; treating underlying cause restores normal appetite in 1–2 weeks.",
        afterDos: isHi
          ? ["दिन में 3 भारी भोजन के बजाय 5–6 छोटे, हल्के व ताज़े भोजन (मूँग खिचड़ी, दही, सूप, फल) लें", "भोजन के 30 मिनट बाद गुनगुना जीरा-अजवाइन पानी पिएँ और रोज़ 20 मिनट टहलें"]
          : ["Eat 5–6 small, light nutritious meals instead of skipping food or forcing heavy meals", "Sip warm cumin/ajwain water, walk gently 20 min daily, and stay hydrated"],
        afterDonts: isHi
          ? ["बिना डॉक्टर पूछे मोटा होने या भूख बढ़ाने की स्टेरॉयड गोली/टॉनिक बिल्कुल न लें", "जंक फूड, अधिक चाय-कॉफ़ी या लंबे समय तक खाली पेट न रहें"]
          : ["Do NOT take unprescribed appetite-boosting steroids or weight-gain tablets", "Avoid heavy oily/spicy junk food, excessive tea/coffee, or skipping fluids"]
      },
      isHi ? "भूख न लगना व पाचन कमज़ोरी (Loss of Appetite)" : "Loss of Appetite & Digestion Care",
      isHi
    );
  }

  // 24. Hair Fall & Dandruff
  if (/\b(hair fall|hairfall|hairloss|bald|dandruff|roosi|baal|jhadna|scalp)\b|बाल झड़ना|रूसी|डैंड्रफ/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "रूसी (Dandruff) के लिए हफ्ते में 2 बार Ketoconazole 2% मेडिकेटेड शैम्पू; बाल झड़ने के सही कारण (Iron/Ferritin, Vitamin D, B12, Thyroid) के लिए खून की जाँच के बाद डॉक्टर की सलाह से Biotin या Iron/Vitamin सप्लीमेंट्स।"
          : "For dandruff/flaky scalp: Ketoconazole 2% medicated anti-dandruff shampoo twice weekly (leave 5 min before rinsing). For hair fall: test Ferritin/Iron, Thyroid (TSH), Vitamin D & B12 before starting Biotin/nutritional supplements.",
        sideEffects: isHi
          ? "Ketoconazole शैम्पू ज़्यादा इस्तेमाल से बाल थोड़े रूखे हो सकते हैं।"
          : "Ketoconazole shampoo may cause mild scalp dryness; excessive Biotin before lab tests can skew thyroid results.",
        onset: isHi
          ? "रूसी 2–3 हफ्तों में कंट्रोल होती है; बाल झड़ना कम होने में पोषण व इलाज से 6–12 हफ्ते लगते हैं।"
          : "Dandruff improves in 2–3 weeks; hair fall reduction takes 6–12 weeks of consistent care.",
        afterDos: isHi
          ? ["प्रोटीन (दाल, अंडा, पनीर, मूँगफली) और हरी सब्ज़ियाँ बढ़ाएँ", "गुनगुने पानी से बाल धोएँ और हल्के हाथों से सिर की मालिश करें"]
          : ["Increase dietary protein (dal, paneer, eggs, nuts) and iron-rich greens", "Wash scalp gently with lukewarm water and manage sleep/stress"],
        afterDonts: isHi
          ? ["बिना डॉक्टर के हार्मोन या स्टेरॉयड लोशन सिर पर न लगाएँ", "गीले बालों में तेज़ कंघी या बहुत गर्म हेयर ड्रायर का उपयोग न करें"]
          : ["Do NOT apply unprescribed steroid lotions or harsh chemical treatments", "Avoid combing wet hair aggressively or excess heat styling"]
      },
      isHi ? "बाल झड़ना व रूसी (Hair Fall & Dandruff)" : "Hair Fall & Scalp Care",
      isHi
    );
  }

  // 25. Tingling, Numbness, Burning Feet/Hands
  if (/\b(numb|numbness|tingling|neuropathy|sunn|jhanjhanahat|jhunjhunahat|pair me jalan)\b|सुन्न|झनझनाहट|तलवों में जलन/.test(q)) {
    return formatMedicineProfileText(
      {
        medicine: isHi
          ? "नसों में झनझनाहट या सुन्नपन के लिए ब्लड शुगर और Vitamin B12 की जाँच कराएँ; डॉक्टर/फार्मासिस्ट की सलाह से Methylcobalamin (Vitamin B12) या Neurobion सप्लीमेंट्स लिए जा सकते हैं।"
          : "Check Fasting Blood Sugar and Vitamin B12 levels first; doctor/pharmacist may advise Methylcobalamin (Vitamin B12) supplement. Urgent 112 if sudden one-sided numbness with facial droop or slurred speech.",
        sideEffects: isHi
          ? "Vitamin B12 आमतौर पर सुरक्षित है; चेहरे/एक तरफ़ का अचानक सुन्नपन स्ट्रोक का संकेत हो सकता है।"
          : "Vitamin B12 is safe at recommended dose, but sudden one-sided numbness is a stroke emergency.",
        onset: isHi
          ? "नसों की कमज़ोरी को बी12 व शुगर नियंत्रण से सुधरने में 2–4 हफ्ते लगते हैं।"
          : "Vitamin/nerve symptoms improve gradually over 2–4 weeks once deficiency or sugar is managed.",
        afterDos: isHi
          ? ["हाथ-पैर को हल्के गुनगुने पानी में 10 मिनट डुबोएँ और आरामदायक जूते पहनें", "शक्कर, B12 और थायरॉइड की जाँच डॉक्टर से कराएँ"]
          : ["Soak feet/hands gently in lukewarm (not hot) water and wear cushioned footwear", "Test Blood Sugar and Vitamin B12 promptly"],
        afterDonts: isHi
          ? ["एक ही मुद्रा में देर तक पालथी या पैर मोड़कर न बैठें", "शराब व धूम्रपान से बचें (ये नसों को नुकसान पहुँचाते हैं)"]
          : ["Do NOT ignore sudden one-sided weakness/slurred speech (call 112)", "Avoid prolonged tight sitting postures and alcohol"]
      },
      isHi ? "हाथ-पैर सुन्न होना व झनझनाहट" : "Numbness, Tingling & Nerve Care",
      isHi
    );
  }

  // 26. Unmatched Non-Medical / Gibberish Guard
  if (!hasHealthIntent(query)) {
    return isHi
      ? `“${query}” से कोई स्पष्ट स्वास्थ्य समस्या या लक्षण समझ नहीं आया।\n\nआरोग्य360 केवल फ़र्स्ट-एड, बीमारी के लक्षणों और प्राथमिक दवाई की जानकारी देता है। कृपया अपनी स्वास्थ्य समस्या साफ़ लिखें (जैसे: बुखार, भूख न लगना, सिर दर्द, पेट गैस, जलना, कट, दाद-खुजली, या मोच)।`
      : `I couldn't detect a specific medical symptom or first-aid issue in "${query}".\n\nAarogya360 is dedicated strictly to health symptoms, emergencies, and OTC first-aid guidance. Please describe the symptom or problem (e.g., fever, loss of appetite, burn, headache, loose motion, skin rash, or snake bite) so I can help accurately.`;
  }

  // 27. General Verified Health Query Guidance (tailored reminder without forcing wrong medicine)
  return formatMedicineProfileText(
    {
      medicine: isHi
        ? `“${query}” के सटीक इलाज के लिए पहले नज़दीकी डॉक्टर या फार्मासिस्ट से सलाह लें (बिना पक्की जाँच के एंटीबायोटिक, स्टेरॉयड या तेज़ पेनकिलर न खाएँ); कमज़ोरी/पानी की कमी में ORS सुरक्षित है।`
        : `Consult a qualified doctor or pharmacist for a targeted prescription for "${query}" before taking antibiotics, steroids, or strong painkillers; ORS hydration and rest are safe supportive steps meanwhile.`,
      sideEffects: isHi
        ? "बिना जाँच के गलत दवाई लेने से एलर्जी, एसिडिटी या बीमारी के लक्षण बिगड़ने का खतरा रहता है।"
        : "Unverified medications risk drug allergies, gastric bleeding, or masking the real underlying cause.",
      onset: isHi
        ? "प्राथमिक देखभाल तुरंत शुरू करें; यदि 24–48 घंटे में आराम न मिले या लक्षण बढ़ें तो डॉक्टर को दिखाएँ।"
        : "Start supportive rest and hydration now; consult a physician if symptoms persist beyond 24–48 hours or worsen.",
      afterDos: isHi
        ? ["मरीज़ के बुखार, साँस और होश पर नज़र रखें — गंभीर स्थिति में तुरंत 112 बुलाएँ", "आरोग्य360 में सेव किए गए अपने डॉक्टर से बात करें या राष्ट्रीय हेल्पलाइन 1075 डायल करें"]
        : ["Monitor vitals, fever, and alertness closely — call 112 if any emergency signs appear", "Contact your saved Doctor in Aarogya360 or call 1075 (National Health Helpline)"],
      afterDonts: isHi
        ? ["बेहोश या सुस्त व्यक्ति को मुँह से पानी या गोली न दें", "किसी की सुनी-सुनाई पर स्टेरॉयड या एंटीबायोटिक शुरू न करें"]
        : ["Do NOT give food or fluids to a drowsy or unconscious person", "Do NOT self-start unprescribed antibiotics or steroid tablets"]
    },
    isHi ? `“${query}” के लिए स्वास्थ्य सलाह` : `Health Guidance for "${query}"`,
    isHi
  );
}
