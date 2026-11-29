/* =========================================================
   Suraksha — Bilingual Voice & Intent Matcher
   Supports Hindi (hi-IN), Indian English (en-IN), and Hinglish
   ========================================================= */

const STOP_WORDS = new Set([
  "hai", "hain", "ho", "raha", "rahi", "rahe", "gaya", "gayi", "gaye",
  "me", "mein", "ko", "ka", "ki", "ke", "se", "par", "pe", "mere", "mera",
  "meri", "mujhe", "bahut", "thoda", "de", "kar", "karo", "kya", "hua",
  "lag", "rahi", "aa", "liye", "liya", "ne", "wala", "wali",
  "i", "am", "is", "are", "have", "has", "my", "the", "a", "an", "in", "on", "to", "for", "of", "with", "what", "do", "how", "someone",
  "है", "हैं", "हो", "रहा", "रही", "रहे", "गया", "गई", "में", "को", "का", "की", "के", "से", "मेरे", "मेरा", "मेरी", "मुझे", "बहुत", "दे", "ने", "लिया", "लग"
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

export function scoreGuide(item, rawQuery) {
  const q = normalizeText(rawQuery);
  if (!q) return 1;

  // 1. Exact Canonical Mapping Boost (+500 points guarantees perfect topic match)
  if (CANONICAL_TOPICS[q] && CANONICAL_TOPICS[q] === item.id) {
    return 600;
  }

  // 2. Direct ID or exact title match
  if (item.id === q || item.id === q + "s" || item.id + "s" === q) {
    return 550;
  }

  const en = normalizeText(item.en);
  const hi = normalizeText(item.hi);
  let score = 0;

  if (en === q || hi === q) score += 200;
  else if (en.startsWith(q) || hi.startsWith(q)) score += 120;
  else if (
    (q.length >= 3 && (en.includes(q) || hi.includes(q))) ||
    (en.length >= 3 && q.includes(en)) ||
    (hi.length >= 2 && q.includes(hi))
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

  const tokens = q.split(" ").filter(function (t) {
    return t.length > 1 && !STOP_WORDS.has(t);
  });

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
      if (kwSet[i].includes(q) || q.includes(kwSet[i])) score += 25;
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
      enWords.some((w) => w === tok || (tok.length >= 3 && w.startsWith(tok))) ||
      hiWords.some((w) => w === tok || (tok.length >= 3 && w.startsWith(tok))) ||
      (tok.length >= 5 && (en.includes(tok) || hi.includes(tok)))
    ) {
      tokenBest = Math.max(tokenBest, isGeneric ? 10 : 35);
    }

    for (let k = 0; k < kwSet.length; k++) {
      const kw = kwSet[k];
      if (kw === tok) {
        tokenBest = Math.max(tokenBest, isGeneric ? 12 : 50);
      } else if (!kw.includes(" ") && ((tok.length >= 3 && kw.startsWith(tok)) || (kw.length >= 3 && tok.startsWith(kw)))) {
        tokenBest = Math.max(tokenBest, isGeneric ? 10 : 28);
      } else if (kw.includes(" ") && kw.split(" ").includes(tok) && !isGeneric) {
        tokenBest = Math.max(tokenBest, 16);
      }
    }

    if (tokenBest > 0) {
      if (!isGeneric) matchedTokens++;
      score += tokenBest;
    } else if (tok.length >= 4 && stepsBlob.includes(tok)) {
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
