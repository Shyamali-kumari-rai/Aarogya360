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

  const en = normalizeText(item.en);
  const hi = normalizeText(item.hi);
  let score = 0;

  if (en === q || hi === q) score += 150;
  else if (en.startsWith(q) || hi.startsWith(q)) score += 95;
  else if (
    (q.length >= 3 && (en.includes(q) || hi.includes(q))) ||
    (en.length >= 3 && q.includes(en)) ||
    (hi.length >= 2 && q.includes(hi))
  ) {
    score += 75;
  }

  if (item.phrases) {
    for (let i = 0; i < item.phrases.length; i++) {
      const ph = normalizeText(item.phrases[i]);
      if (!ph) continue;
      if (q === ph) score += 140;
      else if (q.includes(ph) || (q.length >= 4 && ph.includes(q))) score += 90;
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
      } else if (!kw.includes(" ") && ((tok.length >= 3 && kw.startsWith(tok)) || (kw.length >= 3 && tok.startsWith(kw)) || (tok.length >= 5 && kw.includes(tok)) || (kw.length >= 5 && tok.includes(kw)))) {
        tokenBest = Math.max(tokenBest, isGeneric ? 10 : 28);
      } else if (kw.includes(" ") && kw.split(" ").includes(tok) && !isGeneric) {
        tokenBest = Math.max(tokenBest, 16);
      }
    }

    if (tokenBest > 0) {
      if (!isGeneric) matchedTokens++;
      score += tokenBest;
    } else if (tok.length >= 4 && stepsBlob.includes(tok)) {
      // Weak tie-breaker only; does not count toward strong multi-keyword match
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
