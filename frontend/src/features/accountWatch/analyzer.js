/**
 * On-device message checker for the website (no network calls).
 * The logic lives in ../ai/analyzerCore.js so the browser extension can use exactly the same checker.
 * The opt-in "Deeper AI check" (Claude or ChatGPT through the backend) lives in ../ai/aiApi.js.
 *
 * analyzeMessage(text) → { score, level, categories, matches, phoneNumbers, scripts }
 */
import { createAnalyzer } from "../ai/analyzerCore.js";
import lexicon from "../ai/lexicon.json";

const analyzer = createAnalyzer(lexicon);

export const { analyzeMessage, setExtraTerms, detectScripts, levelForScore } = analyzer;
