/**
 * Disguise mode: SafeSignal opens as a plain weather page and the browser tab is
 * titled "Weather". Typing the PIN in the city search box unlocks the real app.
 * The PIN is stored only as a salted SHA-256 hash on this device.
 */
import { sha256Hex } from "../../services/sha256";
const KEY = "safesignal_disguise";
const EVENT = "safesignal-disguise-changed";
const SUN_ICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="#f5b301"/><g stroke="#f5b301" stroke-width="5" stroke-linecap="round"><path d="M32 4v8M32 52v8M4 32h8M52 32h8M12 12l6 6M46 46l6 6M12 52l6-6M46 18l6-6"/></g></svg>'
  );

let unlocked = false;

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

async function hash(pin, salt) {
  return sha256Hex(`${salt}:${pin}`);
}

export function isDisguiseOn() {
  return Boolean(read()?.hash);
}

export function isLocked() {
  return isDisguiseOn() && !unlocked;
}

/**
 * pin unlocks the app. wipePin (optional) is an emergency PIN: typed in the weather search,
 * it silently erases everything SafeSignal keeps on this device and leaves the site.
 */
export async function enableDisguise(pin, wipePin = "") {
  const salt = [...crypto.getRandomValues(new Uint8Array(12))].map((byte) => byte.toString(16)).join("");
  const saved = { salt, hash: await hash(pin, salt) };
  if (wipePin) saved.wipeHash = await hash(`wipe:${wipePin}`, salt);
  localStorage.setItem(KEY, JSON.stringify(saved));
  unlocked = true;
  window.dispatchEvent(new Event(EVENT));
}

export function disableDisguise() {
  localStorage.removeItem(KEY);
  unlocked = false;
  window.dispatchEvent(new Event(EVENT));
}

export function hasWipePin() {
  return Boolean(read()?.wipeHash);
}

/** Returns "unlocked", "wipe" (the emergency wipe PIN was typed) or false. */
export async function tryUnlock(pin) {
  const saved = read();
  if (!saved || !/^\d{4,6}$/.test(pin)) return false;
  if (saved.wipeHash && (await hash(`wipe:${pin}`, saved.salt)) === saved.wipeHash) return "wipe";
  if ((await hash(pin, saved.salt)) !== saved.hash) return false;
  unlocked = true;
  window.dispatchEvent(new Event(EVENT));
  return "unlocked";
}

export function lockNow() {
  unlocked = false;
  window.dispatchEvent(new Event(EVENT));
}

export function onDisguiseChange(callback) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

/** Tab title + icon: "Weather" whenever disguise mode is on. */
export function applyDocumentDisguise() {
  let link = document.querySelector("link[rel='icon']");
  if (isDisguiseOn()) {
    document.title = "Weather";
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = SUN_ICON;
  } else {
    document.title = "SafeSignal";
    if (link?.href === SUN_ICON) link.href = "/icons/icon.svg";
  }
}
