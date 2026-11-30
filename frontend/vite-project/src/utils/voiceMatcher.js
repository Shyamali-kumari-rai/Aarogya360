/* =========================================================
   Suraksha — Bilingual Voice & Intent Matcher
   Supports Hindi (hi-IN), Indian English (en-IN), and Hinglish
   ========================================================= */

const STOP_WORDS = new Set([
  "hai", "hain", "ho", "raha", "rahi", "rahe", "gaya", "gayi", "gaye",
  "me", "mein", "ko", "ka", "ki", "ke", "se", "par", "pe", "mere", "mera",
  "meri", "mujhe", "bahut", "thoda", "de", "kar", "karo", "kya", "hua",
  "lag", "aa", "liye", "liya", "ne", "wala", "wali", "batao", "bataye", "bataiye",
  "kuch", "bhi", "nahi", "nhi", "toh", "aur", "aur", "sir", "madam", "bhai", "dost",
  "i", "am", "is", "are", "have", "has", "had", "my", "the", "a", "an", "in", "on", "to", "for", "of", "with", "what", "do", "does", "how", "why", "who", "when", "where", "which", "someone", "please", "pls", "tell", "give", "me", "about", "want", "need", "feeling", "getting", "having", "can", "you",
  "hello", "hi", "hey", "hlo", "helo", "namaste", "namaskar", "aarogya", "aarogya360", "suraksha",
  "है", "हैं", "हो", "रहा", "रही", "रहे", "गया", "गई", "में", "को", "का", "की", "के", "से", "मेरे", "मेरा", "मेरी", "मुझे", "बहुत", "दे", "ने", "लिया", "लग", "क्या", "बताओ", "बताएं", "कृपया", "नमस्ते", "आरोग्य", "आरोग्य360"
]);

// Exact canonical topic routing: direct query -> dedicated medical protocol
const CANONICAL_TOPICS = {
  burn: "burns",
  burns: "burns",
  burning: "burns",
  scald: "burns",
  fire: "burns",
  jalna: "burns",
  "jal gaya": "burns",
  "aag se jalna": "burns",
  "garam pani se jalna": "burns",
  fever: "fever",
  bukhar: "fever",
  "high fever": "fever",
  "tez bukhar": "fever",
  temperature: "fever",
  tapman: "fever",
  chills: "fever",
  headache: "headache",
  "sar dard": "headache",
  "sir dard": "headache",
  migraine: "headache",
  "sar me dard": "headache",
  "sir me dard": "headache",
  "stomach pain": "stomach-pain",
  "stomach ache": "stomach-pain",
  "pet dard": "stomach-pain",
  "pet me dard": "stomach-pain",
  acidity: "stomach-pain",
  gas: "stomach-pain",
  heartburn: "stomach-pain",
  indigestion: "stomach-pain",
  badhazmi: "stomach-pain",
  "seene me jalan": "stomach-pain",
  vomit: "food-poisoning",
  vomiting: "food-poisoning",
  ulti: "food-poisoning",
  "loose motion": "food-poisoning",
  diarrhea: "food-poisoning",
  dast: "food-poisoning",
  "pet kharab": "food-poisoning",
  "food poisoning": "food-poisoning",
  cough: "cold-cough",
  khansi: "cold-cough",
  cold: "cold-cough",
  zukham: "cold-cough",
  sardi: "cold-cough",
  "sore throat": "cold-cough",
  throat: "cold-cough",
  "gala dard": "cold-cough",
  "gala kharab": "cold-cough",
  gala: "cold-cough",
  "gale me dard": "cold-cough",
  tonsil: "cold-cough",
  tonsillitis: "cold-cough",
  khichkhich: "cold-cough",
  toothache: "toothache",
  "daant dard": "toothache",
  "dant dard": "toothache",
  "tooth pain": "toothache",
  "teeth pain": "toothache",
  rash: "skin-rash",
  "skin rash": "skin-rash",
  khujli: "skin-rash",
  itching: "skin-rash",
  daad: "skin-rash",
  ringworm: "skin-rash",
  fungal: "skin-rash",
  allergy: "allergy",
  hives: "allergy",
  chhipaki: "allergy",
  asthma: "asthma",
  saans: "asthma",
  "saans phoolna": "asthma",
  "saans lene me takleef": "asthma",
  cramps: "period-pain",
  period: "period-pain",
  "period pain": "period-pain",
  "periods dard": "period-pain",
  mahavari: "period-pain",
  constipation: "constipation",
  kabz: "constipation",
  "pet saaf": "constipation",
  uti: "uti",
  "urine infection": "uti",
  "peshab me jalan": "uti",
  eye: "eye",
  "eye injury": "eye",
  "eye pain": "eye",
  "eye infection": "eye",
  aankh: "eye",
  "aankh me dard": "eye",
  "aankh lal": "eye",
  ear: "ear-pain",
  "ear pain": "ear-pain",
  kaan: "ear-pain",
  "kaan dard": "ear-pain",
  "kan dard": "ear-pain",
  "back pain": "back-neck-pain",
  "kamar dard": "back-neck-pain",
  "neck pain": "back-neck-pain",
  "gardan dard": "back-neck-pain",
  fracture: "fracture",
  haddi: "fracture",
  "haddi tootna": "fracture",
  "bone broken": "fracture",
  snake: "snake",
  "snake bite": "snake",
  saanp: "snake",
  "saanp kaatna": "snake",
  "dog bite": "dog-bite",
  kutta: "dog-bite",
  "kutta katna": "dog-bite",
  "kutte ne kaata": "dog-bite",
  heat: "heat",
  "heat stroke": "heat",
  loo: "heat",
  dehydration: "dehydration",
  pyaas: "dehydration",
  bp: "blood-pressure",
  "blood pressure": "blood-pressure",
  "high bp": "blood-pressure",
  "low bp": "blood-pressure",
  sugar: "lowsugar",
  "low sugar": "lowsugar",
  diabetes: "lowsugar",
  fainting: "fainting",
  chakkar: "fainting",
  dizziness: "fainting",
  behoshi: "fainting",
  heart: "heart",
  "heart attack": "heart",
  "chest pain": "heart",
  "seene me dard": "heart",
  sprain: "limb-pain",
  moch: "limb-pain",
  "pair mudna": "limb-pain",
  "ankle sprain": "limb-pain",
  cut: "minor-cut",
  "minor cut": "minor-cut",
  chot: "minor-cut",
  ghav: "minor-cut",
  wound: "minor-cut",
  bleeding: "bleeding",
  khoon: "bleeding",
  "khoon behna": "bleeding",
  chhale: "mouth-ulcer",
  chala: "mouth-ulcer",
  "mouth ulcer": "mouth-ulcer",
  "muh ke chhale": "mouth-ulcer",
  dengue: "dengue-malaria",
  malaria: "dengue-malaria",
  chikungunya: "dengue-malaria",
  "body pain": "body-pain",
  "badan dard": "body-pain",
  "insect sting": "insect-sting",
  "insect bite": "insect-sting",
  "bee sting": "insect-sting",
  bicchu: "insect-sting",
  scorpion: "insect-sting",
  dank: "insect-sting",
  poison: "poison",
  zeher: "poison",
  nosebleed: "nosebleed",
  "nose bleed": "nosebleed",
  nakseer: "nosebleed",
  "naak se khoon": "nosebleed",
  choking: "choking",
  "gala ghutna": "choking",
  cpr: "cpr",
  drown: "drown",
  doobna: "drown",
  shock: "shock",
  "electric shock": "shock",
  current: "shock",
  seizure: "seizure",
  mirgi: "seizure",
  daura: "seizure",
  pregnancy: "pregnancy-emergency",
  garbhavastha: "pregnancy-emergency"
};

export function normalizeText(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[.,!?।;:"'()\-–—/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function hasDevanagari(text) {
  return /[\u0900-\u097F]/.test(text || "");
}

const HEALTH_INTENT_REGEX = new RegExp(
  [
    // General medical / symptom / OTC words (EN + Hinglish)
    "\\b(pain|ache|hurt|hurting|swelling|swollen|fever|temperature|chills|shiver|shivering|cold|cough|sore|throat|tonsil|tonsillitis|vomit|vomiting|nausea|diarrhea|diarrhoea|loose motion|loose motions|dysentery|acidity|gas|gastric|heartburn|reflux|indigestion|bloating|constipation|piles|fissure|appetite|hunger|ulcer|canker|blister|rash|itch|itching|hives|allergy|allergic|anaphylaxis|fungal|ringworm|boil|abscess|pimple|acne|dandruff|pus|infection|infected|burn|burns|scald|cut|bleed|bleeding|blood|wound|scrape|graze|bruise|fracture|sprain|strain|cramp|cramps|period|periods|menstrual|pregnant|pregnancy|labour|delivery|miscarriage|headache|migraine|dizzy|dizziness|vertigo|faint|fainting|unconscious|seizure|fits|having a fit|epilepsy|convulsion|choking|choke|cpr|drown|drowning|shock|stroke|paralysis|heart|chest|asthma|inhaler|wheezing|breathless|breathing|apnea|sugar|diabetes|glucose|insulin|hypoglycemia|bp|blood pressure|hypertension|hypotension|pulse|vitals|dehydration|dehydrated|fatigue|weakness|weak|tired|anemia|anaemia|hemoglobin|hb|vitamin|calcium|iron|deficiency|thyroid|tsh|pcod|pcos|jaundice|hepatitis|liver|kidney|stone|typhoid|dengue|malaria|chikungunya|flu|corona|covid|pneumonia|bronchitis|sinus|sinusitis|arthritis|gout|sciatica|insomnia|sleepless|stress|anxiety|panic|depression|numb|numbness|tingling|lump|lymph|hiccup|hiccups|discharge|yeast|hair fall|hairloss|weight loss|snake|dog|cat|monkey|rat|mosquito|bee|wasp|scorpion|spider|bite|bitten|sting|poison|poisoning|toxic|overdose|chemical|pesticide|rabies|tetanus|vaccine|injection|medicine|med|pill|pills|tablet|tablets|capsule|syrup|ointment|cream|lotion|drops|ors|paracetamol|ibuprofen|aspirin|cetirizine|antacid|pantoprazole|antibiotic|bandage|first aid|first-aid|emergency|ambulance|doctor|clinic|hospital|opd|symptom|symptoms|disease|illness|sick|sickness|remedy|treatment|dosage|dose|side effect|eye|eyes|ear|ears|nose|nosebleed|tooth|teeth|toothache|gum|gums|mouth|tongue|lip|lips|neck|back|spine|shoulder|arm|hand|wrist|finger|stomach|belly|abdomen|leg|knee|ankle|foot|toe|skin|scalp|hair|urine|urinary|uti|stool|bowel)\\b",
    // Hinglish common health terms
    "\\b(dard|bukhar|bukhaar|tapman|thand|kampkampi|sardi|zukham|zukam|jukam|khansi|gala|kharash|khichkhich|ulti|dast|pechis|paachis|pet|pait|badhazmi|jalan|kabz|bawasir|chhale|khujli|daad|khaj|ghamori|ghamauri|phoda|phunsi|mawad|jalna|jal|jala|chot|ghaav|ghav|khoon|haddi|moch|akdan|mahavari|sar|sir|adhasisi|chakkar|behosh|behoshi|mirgi|daura|jhatka|saans|dama|dil|seene|lakwa|lakva|sugar|pasina|kamzori|thakan|piliya|pathri|motijhara|bhook|bhookh|bhukh|bhookha|khana|hazam|pachna|pachan|baal|jhadna|roosi|ganth|gilhari|sunn|jhanjhanahat|jhunjhunahat|hichki|kadwahat|safed pani|vajan|saanp|saap|saamp|kutta|kutte|bandar|bichhu|bichhoo|madhumakkhi|tataiya|dank|zeher|zahar|dawa|dawai|dawaiyan|goli|malham|patti|tika|ilaj|ilaaj|bimari|rog|takleef|mariz|mareez|aankh|kaan|kan|naak|nak|nakseer|daant|dant|masoode|jeebh|kamar|peeth|gardan|pair|haath|ghutna|takhna|twacha|peshab|neend|ghabrahat|bechaini|garbh|garbhvati|prasav|bacha|baccha|shishu)\\b",
    // Medical suffixes (catch uncommon clinical terms like sciatica, dermatitis, neuralgia, etc.)
    "\\b[a-z]{4,}(itis|osis|emia|pathy|algia|oma|phobia|rrhea|pnea)\\b",
    // Hindi Devanagari medical characters/roots
    "(दर्द|बुखार|जुकाम|सर्दी|खाँसी|खांसी|उल्टी|मतली|दस्त|पेट|गैस|एसिडिटी|कब्ज|कब्ज़|बवासीर|छाले|खुजली|दाद|फोड़ा|फुंसी|जलन|जल गया|आग|चोट|खून|हड्डी|मोच|सिर|सर|माइग्रेन|चक्कर|बेहोशी|बेहोश|मिर्गी|दौरा|साँस|अस्थमा|दमा|दिल|सीने|स्ट्रोक|लकवा|शुगर|बीपी|ब्लड प्रेशर|कमज़ोरी|कमजोरी|पीलिया|पथरी|डेंगू|मलेरिया|टाइफाइड|आँख|आंख|कान|नाक|नकसीर|दाँत|दांत|गला|टॉन्सिल|कमर|गर्दन|पेशाब|भूख|अपच|बाल|रूसी|गाँठ|सुन्न|झनझनाहट|वजन|साँप|सांप|कुत्ता|बिच्छू|मधुमक्खी|डंक|ज़हर|जहर|दवा|दवाई|गोली|इलाज|बीमारी|डॉक्टर|अस्पताल|नींद|घबराहट|माहवारी|पीरियड|गर्भवती|प्रसव)"
  ].join("|"),
  "i"
);

const GREETING_PHRASES = new Set([
  "hi", "hello", "hey", "hlo", "helo", "hola", "hii", "hiii",
  "namaste", "namaskar", "pranam", "salaam", "salam",
  "good morning", "good afternoon", "good evening", "good night", "gm", "gn",
  "hello aarogya", "hi aarogya", "hey aarogya", "hello aarogya360", "hi aarogya360",
  "hello suraksha", "hi suraksha", "namaste aarogya", "namaste aarogya360",
  "how are you", "how r u", "kaise ho", "kaisa hai", "kaisi ho", "kya haal", "kya haal hai", "kya hal hai", "sab theek",
  "who are you", "what is your name", "whats your name", "tum kaun ho", "aap kaun ho", "what can you do",
  "thanks", "thank you", "thank u", "thx", "shukriya", "dhanyawad",
  "ok", "okay", "bye", "goodbye", "good bye", "test", "testing", "hello world",
  "नमस्ते", "नमस्कार", "हेलो", "हाय", "प्रणाम", "कैसे हो", "कैसे हैं", "आप कौन हो", "धन्यवाद", "शुक्रिया"
]);

const CLEAR_OFFTOPIC_REGEX = /\b(python|javascript|java|c\+\+|html|css|react|coding|programming|algorithm|sql|cricket|ipl|football|fifa|match score|movie|song|lyrics|joke|jokes|shayari|poem|story|recipe|pizza|biryani|burger|politics|election|prime minister|president|capital of|weather|forecast|temperature outside|stock market|bitcoin|crypto|iphone|laptop|price of|salary|exam|homework|essay|math|algebra|calculus|fitness tips|stay fit|gym workout|dating|horoscope|astrology|lottery)\b/i;

export function hasHealthIntent(rawQuery) {
  const q = normalizeText(rawQuery);
  if (!q) return false;
  if (CANONICAL_TOPICS[q]) return true;
  if (HEALTH_INTENT_REGEX.test(q) || HEALTH_INTENT_REGEX.test(rawQuery || "")) return true;
  return false;
}

export function classifyQueryIntent(rawQuery) {
  const q = normalizeText(rawQuery);
  if (!q) return "empty";

  const health = hasHealthIntent(rawQuery);
  if (health) return "medical";

  if (GREETING_PHRASES.has(q)) return "greeting";

  // Conversational openers like "hello sir", "hi friend", "how are you today" without medical terms
  if (/^(hello|hi|hey|hlo|helo|namaste|namaskar|good morning|good evening|good afternoon|how are you|kaise ho|kaisa hai|who are you)\b/.test(q) && q.split(" ").length <= 5) {
    return "greeting";
  }

  // Random numbers / punctuation / single-character / repeated or keyboard gibberish
  if (
    /^\d+$/.test(q) ||
    q.length <= 2 ||
    /^(.)\1{2,}$/.test(q) ||
    (!hasDevanagari(q) && /^[a-z\s]{5,}$/.test(q) && !/[aeiouy]/.test(q)) ||
    /\b(asdf[a-z]*|qwerty[a-z]*|zxcv[a-z]*)\b/i.test(q)
  ) {
    return "off-topic";
  }

  if (CLEAR_OFFTOPIC_REGEX.test(q)) {
    return "off-topic";
  }

  return "unknown";
}

export function scoreGuide(item, rawQuery) {
  const q = normalizeText(rawQuery);
  if (!q) return 1;

  const intent = classifyQueryIntent(rawQuery);
  if (intent === "greeting" || intent === "off-topic") {
    return 0;
  }

  // 1. Exact Canonical Mapping Boost (+580/+600 points guarantees perfect topic match)
  if (CANONICAL_TOPICS[q] && CANONICAL_TOPICS[q] === item.id) {
    return 600;
  }

  const tokens = q.split(" ").filter(function (t) {
    return t.length > 1 && !STOP_WORDS.has(t);
  });
  const stripped = tokens.join(" ");
  if (stripped && CANONICAL_TOPICS[stripped] && CANONICAL_TOPICS[stripped] === item.id) {
    return 580;
  }

  // 2. Direct ID or exact title match
  if (item.id === q || item.id === q + "s" || item.id + "s" === q) {
    return 550;
  }

  const en = normalizeText(item.en);
  const hi = normalizeText(item.hi);
  let score = 0;

  if (en === q || hi === q) score += 200;
  else if (q.length >= 4 && (en.startsWith(q) || hi.startsWith(q))) score += 120;
  else if (
    (q.length >= 4 && (en.includes(q) || hi.includes(q))) ||
    (en.length >= 4 && q.includes(en)) ||
    (hi.length >= 3 && q.includes(hi))
  ) {
    score += 85;
  }

  if (item.phrases) {
    for (let i = 0; i < item.phrases.length; i++) {
      const ph = normalizeText(item.phrases[i]);
      if (!ph) continue;
      if (q === ph) {
        score += 180;
      } else if (q.includes(ph)) {
        score += 100;
      } else if (ph.split(" ").includes(q) && q.length >= 4) {
        // Only match if 'q' is a whole standalone word in the phrase (e.g. avoid 'burn' matching 'burning')
        score += 40;
      }
    }
  }

  const keywordsList = item.kw || item.keywords || [];
  const kwSet = keywordsList.map(normalizeText).filter(Boolean);
  const stepItems = (item.enSteps || item.steps || []).concat(item.hiSteps || item.stepsHi || []);
  const stepsBlob = normalizeText(stepItems.join(" "));

  // Multi-word keyword phrase boost (e.g. "dog bite", "snake bite", "sar dard", "pet dard")
  for (let k = 0; k < kwSet.length; k++) {
    const kw = kwSet[k];
    if (kw.includes(" ") && (q === kw || q.includes(kw))) {
      score += 85;
    }
  }

  if (tokens.length === 0) {
    for (let i = 0; i < kwSet.length; i++) {
      if (kwSet[i] === q) score += 50;
    }
    return score;
  }

  const GENERIC_WORDS = new Set(["pain", "dard", "bite", "kaata", "chot", "injury", "problem", "attack", "दर्द", "चोट"]);
  const enWords = en.split(" ").filter(Boolean);
  const hiWords = hi.split(" ").filter(Boolean);

  let matchedTokens = 0;
  for (let t = 0; t < tokens.length; t++) {
    const tok = tokens[t];
    let tokenBest = 0;
    const isGeneric = GENERIC_WORDS.has(tok);

    if (
      enWords.some((w) => w === tok || (tok.length >= 4 && w.length >= 4 && w.startsWith(tok))) ||
      hiWords.some((w) => w === tok || (tok.length >= 4 && w.length >= 4 && w.startsWith(tok))) ||
      (tok.length >= 5 && (en.includes(tok) || hi.includes(tok)))
    ) {
      tokenBest = Math.max(tokenBest, isGeneric ? 10 : 35);
    }

    for (let k = 0; k < kwSet.length; k++) {
      const kw = kwSet[k];
      if (kw === tok) {
        tokenBest = Math.max(tokenBest, isGeneric ? 12 : 50);
      } else if (
        !kw.includes(" ") &&
        tok.length >= 4 &&
        kw.length >= 4 &&
        (kw.startsWith(tok) || tok.startsWith(kw))
      ) {
        tokenBest = Math.max(tokenBest, isGeneric ? 10 : 28);
      } else if (kw.includes(" ") && kw.split(" ").includes(tok) && !isGeneric) {
        tokenBest = Math.max(tokenBest, 16);
      }
    }

    if (tokenBest > 0) {
      if (!isGeneric) matchedTokens++;
      score += tokenBest;
    } else if (tok.length >= 5 && stepsBlob.split(" ").includes(tok)) {
      score += 3;
    }
  }

  if (matchedTokens >= 2) {
    score += matchedTokens * 18;
  }

  return score;
}

export function findBestMatches(query, guides) {
  const q = normalizeText(query);
  if (!q) return guides.slice();

  return guides
    .map(function (item) {
      return { item: item, score: scoreGuide(item, q) };
    })
    .filter(function (entry) {
      return entry.score > 0;
    })
    .sort(function (a, b) {
      return b.score - a.score;
    })
    .map(function (entry) {
      return entry.item;
    });
}
