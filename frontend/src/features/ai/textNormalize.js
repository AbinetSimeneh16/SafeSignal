/**
 * Text normalization — JavaScript twin of backend/apps/moderation/textnorm.py.
 * Both must behave the same.
 *
 * Undoes common disguises: sh4rmuta → sharmuta, s.h.a.r.m.u.t.a → sharmuta,
 * ሸ ር ሙ ጣ → ሸርሙጣ, stuuuupid → stuupid.
 */

const LEET = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s" };

const INVISIBLE = /[​‌‍⁠﻿­]/g;
const ETHIOPIC_PUNCT = /[፡-፨]/g;
// Curly and other apostrophes become ' (Afaan Oromoo uses it inside words: moo'atte, har'a)
const APOSTROPHES = /[\u2018\u2019\u02BC\u0060\u00B4]/g;
const LATIN_TOKEN = /[a-z0-9@$]+/g;
const SPACED_LATIN = /(?<![a-z])(?:[a-z][ .\-_*]){2,}[a-z](?![a-z])/g;
const SPACED_ETHIOPIC = /(?<![ሀ-፿])(?:[ሀ-፿][ .\-_*]){2,}[ሀ-፿](?![ሀ-፿])/g;
const SEPARATORS = /[ .\-_*]/g;
const REPEAT3 = /(.)\1{2,}/gu;
const REPEAT2 = /(.)\1+/gu;
const SPACES = /\s+/g;

function unleet(token) {
  if (/[a-z]/.test(token) && /[0-9@$]/.test(token)) {
    return [...token].map((char) => LEET[char] ?? char).join("");
  }
  return token;
}

/** Normalized text used for the AI model. */
export function normalize(text) {
  let value = (text || "").normalize("NFC").toLowerCase();
  value = value.replace(INVISIBLE, "");
  value = value.replace(APOSTROPHES, "'");
  value = value.replace(ETHIOPIC_PUNCT, " ");
  value = value.replace(LATIN_TOKEN, unleet);
  value = value.replace(SPACED_LATIN, (match) => match.replace(SEPARATORS, ""));
  value = value.replace(SPACED_ETHIOPIC, (match) => match.replace(SEPARATORS, ""));
  value = value.replace(REPEAT3, "$1$1");
  return value.replace(SPACES, " ").trim();
}

/** Stronger form for word-list matching: repeated letters become one (stuupid → stupid). */
export function squeeze(text) {
  return normalize(text).replace(REPEAT2, "$1");
}

