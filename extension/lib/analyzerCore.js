/**
 * The message checker's core, shared by the website and the browser extension.
 * createAnalyzer(lexicon) → { analyzeMessage, setExtraTerms, detectScripts, levelForScore }
 *
 * Undoes common disguises (sh4rmuta, s.h.a.r.m.u.t.a, ሸ ር ሙ ጣ, stuuupid) and works on English,
 * Amharic (Ge'ez), Amharic typed in Latin letters, Tigrinya and mixed messages.
 * No network calls: everything runs on the device.
 */
import { squeeze } from "./textNormalize.js";

const CATEGORY_WEIGHTS = {
  THREAT: 45,
  BLACKMAIL: 45,
  STALKING: 35,
  HARASSMENT: 30, // a slur aimed at someone is at least medium risk
  SCAM: 25,
  PHISHING: 25,
  URGENCY: 10,
};

const ETHIOPIC = /[ሀ-፿]/;
const LATIN = /[a-z]/i;
const LINK_PATTERN = /\b(?:https?:\/\/|www\.)\S+|\b(?:bit\.ly|tinyurl\.com|t\.me|cutt\.ly|shorturl\.at)\/\S+/gi;
const PHONE_PATTERN = /(?:\+?251|\b0)[\s-]?[79]\d{2}[\s-]?\d{2}[\s-]?\d{2}[\s-]?\d{2}\b/g;

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Compile a list of {term, category} into fast matchers (squeezed, like the text). */
function compile(terms) {
  const latin = {};
  const ethiopic = [];
  for (const { term, category } of terms) {
    if (!CATEGORY_WEIGHTS[category]) continue;
    const key = squeeze(term);
    if (!key) continue;
    if (ETHIOPIC.test(key)) ethiopic.push({ key, term, category });
    else (latin[category] ||= []).push({ key, term });
  }
  const latinRegex = Object.fromEntries(
    Object.entries(latin).map(([category, list]) => {
      const sorted = [...list].sort((a, b) => b.key.length - a.key.length);
      const byKey = Object.fromEntries(sorted.map((item) => [item.key, item.term]));
      const regex = new RegExp(
        `(?<![\\p{L}\\p{N}])(${sorted.map((item) => escapeRegex(item.key)).join("|")})(?![\\p{L}\\p{N}])`,
        "giu"
      );
      return [category, { regex, byKey }];
    })
  );
  return { latinRegex, ethiopic };
}

export function createAnalyzer(lexicon) {
  // Common Amharic words when typed in Latin letters (used to label the message's languages).
  const LATIN_AMHARIC_HINTS = new Set([
    ..."selam ebakish ebakih anchi ante nesh neh new alew zare nege betam min man yet lij set bet ahun hulle amesegnalehu enkuan des alesh endet tinant mata buna laki laku awkalew".split(" "),
    // plus every word of the Latin-script Amharic/Tigrinya entries in the dictionary
    ...lexicon.terms.filter((item) => item.lang.endsWith("-Latn")).flatMap((item) => squeeze(item.term).split(" ")),
  ]);

  // Common Afaan Oromoo words (Oromo is written in Latin letters).
  const OROMO_HINTS = new Set([
    ..."akkam nagaa galatoomi maaloo ani ati isheen inni nuti isin maal maaliif eessa yoom eenyu kee koo keessan jira jirta jirtu hin dhufi deemi bilbili ergi suuraa nama dubartii intala obboleettii mana har'a boru amma garuu akka sitti natti naaf siif waan kana sana".split(" "),
    ...lexicon.terms.filter((item) => item.lang === "om").flatMap((item) => squeeze(item.term).split(" ")),
  ]);

  let baseMatchers = compile(lexicon.terms);
  let extraTermsKey = "";

  /** Add community-approved code words (fetched from the backend). */
  function setExtraTerms(terms) {
    const key = JSON.stringify(terms || []);
    if (key === extraTermsKey) return;
    extraTermsKey = key;
    baseMatchers = compile([...lexicon.terms, ...(terms || [])]);
  }

  function levelForScore(score) {
    if (score >= 60) return "high";
    if (score >= 30) return "medium";
    return "low";
  }

  /** Which scripts/languages the message uses — shown in the result. */
  function detectScripts(text) {
    const scripts = [];
    const hasEthiopic = ETHIOPIC.test(text);
    const hasLatin = LATIN.test(text);
    if (hasEthiopic) scripts.push("ETHIOPIC");
    if (hasLatin) {
      const words = squeeze(text).split(/[^a-z']+/);
      const oromoWords = words.filter((word) => OROMO_HINTS.has(word)).length;
      const amharicWords = words.filter((word) => LATIN_AMHARIC_HINTS.has(word.replace(/'/g, ""))).length;
      if (oromoWords > 0 && oromoWords >= amharicWords) scripts.push("LATIN_OROMO");
      else scripts.push(amharicWords > 0 ? "LATIN_AMHARIC" : "LATIN");
    }
    if (hasEthiopic && hasLatin) scripts.push("MIXED");
    return scripts;
  }

  function analyzeMessage(rawText) {
    const text = (rawText || "").normalize("NFC");
    const squeezed = squeeze(text);
    const found = {};

    for (const [category, { regex, byKey }] of Object.entries(baseMatchers.latinRegex)) {
      for (const match of squeezed.matchAll(regex)) {
        (found[category] ||= new Set()).add(byKey[match[1]] || match[1]);
      }
    }
    for (const { key, term, category } of baseMatchers.ethiopic) {
      if (squeezed.includes(key)) (found[category] ||= new Set()).add(term);
    }

    const links = text.match(LINK_PATTERN) || [];
    for (const link of links) (found.PHISHING ||= new Set()).add(link.slice(0, 40));

    // Score: full weight per category found, plus a little for each extra warning sign.
    let score = 0;
    for (const [category, hits] of Object.entries(found)) {
      score += CATEGORY_WEIGHTS[category] + Math.min(hits.size - 1, 3) * 5;
    }
    if (found.SCAM && found.URGENCY) score += 10; // money + "hurry" is a classic scam
    if (found.THREAT || found.BLACKMAIL) score = Math.max(score, 65); // always high risk
    score = Math.min(100, score);

    const categories = Object.keys(found).sort((a, b) => CATEGORY_WEIGHTS[b] - CATEGORY_WEIGHTS[a]);
    return {
      score,
      level: levelForScore(score),
      categories,
      matches: [...new Set(Object.values(found).flatMap((hits) => [...hits]))].slice(0, 12),
      phoneNumbers: [...new Set(text.match(PHONE_PATTERN) || [])],
      scripts: detectScripts(text),
    };
  }

  return { analyzeMessage, setExtraTerms, detectScripts, levelForScore };
}
