/**
 * Stealth mode: the address bar always shows just the site's home address, and SafeSignal
 * pages are not added to the browser history (the app moves between pages in memory).
 * Someone looking at the history sees one visit to the site, not "/guides/blackmail" etc.
 */
const KEY = "safesignal_stealth";

export function isStealthOn() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function setStealth(on) {
  try {
    if (on) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    // Ignore storage errors.
  }
}
