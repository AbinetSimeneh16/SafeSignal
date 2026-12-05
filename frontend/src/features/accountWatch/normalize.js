/**
 * Turn whatever the user typed into one standard form, so reports for the
 * same account are counted together.
 *   "@Abebe_1", "abebe_1", "https://t.me/Abebe_1"  → "abebe_1"
 *   "0911 22 33 44", "+251-911-223344", "911223344" → "+251911223344"
 *
 * The backend must apply the same rules (see docs/api-contract.md).
 */

export const PLATFORMS = ["TELEGRAM", "PHONE", "FACEBOOK", "INSTAGRAM", "TIKTOK", "WHATSAPP", "OTHER"];

// Platforms where the account is a phone number.
const PHONE_PLATFORMS = new Set(["PHONE", "WHATSAPP"]);

const URL_PREFIXES = [
  /^(?:https?:\/\/)?(?:www\.)?(?:t\.me|telegram\.me)\//i,
  /^(?:https?:\/\/)?(?:www\.|m\.)?(?:facebook\.com|fb\.com)\//i,
  /^(?:https?:\/\/)?(?:www\.)?instagram\.com\//i,
  /^(?:https?:\/\/)?(?:www\.)?tiktok\.com\/@?/i,
];

/** Ethiopian numbers → +2519XXXXXXXX or +2517XXXXXXXX. Returns null if it isn't a valid number. */
export function normalizePhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("251")) digits = digits.slice(3);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  if (/^[79]\d{8}$/.test(digits)) return `+251${digits}`;
  return null;
}

export function normalizeUsername(value) {
  let name = String(value || "").trim();
  for (const prefix of URL_PREFIXES) name = name.replace(prefix, "");
  name = name.split(/[/?#]/)[0]; // drop anything after the username in a link
  return name.replace(/^@+/, "").toLowerCase();
}

/**
 * Returns { identifier, error } where error is a translation key, or null.
 */
export function normalizeAccount(platform, value) {
  if (!String(value || "").trim()) return { identifier: "", error: "analyzer.account.empty" };
  if (PHONE_PLATFORMS.has(platform)) {
    const phone = normalizePhone(value);
    return phone ? { identifier: phone, error: null } : { identifier: "", error: "analyzer.account.invalidPhone" };
  }
  const username = normalizeUsername(value);
  return username ? { identifier: username, error: null } : { identifier: "", error: "analyzer.account.empty" };
}
