/**
 * The user's privacy and app settings, kept on this device.
 * Changed on the My Account page; read by other features.
 */
import { useCallback, useEffect, useState } from "react";

const SETTINGS_KEY = "safesignal_settings";
const CHANGE_EVENT = "safesignal-settings-changed";

export const QUICK_EXIT_OPTIONS = {
  // VITE_QUICK_EXIT_URL in .env replaces the default weather page.
  weather: import.meta.env.VITE_QUICK_EXIT_URL || "https://www.google.com/search?q=weather+addis+ababa",
  news: "https://www.bbc.com/amharic",
  recipes: "https://www.google.com/search?q=ethiopian+recipes",
};

export const AUTO_DELETE_OPTIONS = [7, 30, 90, 0]; // days; 0 = keep until I delete

export const DEFAULT_SETTINGS = {
  quickExit: "weather",
  shareIncidentsByDefault: true,
  autoDeleteDays: 30,
  blurSensitive: true,
};

export function getSettings() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY)) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(changes) {
  const next = { ...getSettings(), ...changes };
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors; the change still applies until reload.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return next;
}

export function getQuickExitUrl() {
  return QUICK_EXIT_OPTIONS[getSettings().quickExit] || QUICK_EXIT_OPTIONS.weather;
}

/** React hook: [settings, update]. Stays in sync across components. */
export function useSettings() {
  const [settings, setSettings] = useState(getSettings);

  useEffect(() => {
    const sync = () => setSettings(getSettings());
    window.addEventListener(CHANGE_EVENT, sync);
    return () => window.removeEventListener(CHANGE_EVENT, sync);
  }, []);

  const update = useCallback((changes) => setSettings(saveSettings(changes)), []);
  return [settings, update];
}

/** Every key SafeSignal stores on the device (used by "Delete all my data"). */
export function clearAllLocalData() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith("safesignal") || key === "access_token" || key === "refresh_token")
      .forEach((key) => localStorage.removeItem(key));
    sessionStorage.clear();
  } catch {
    // Ignore storage errors.
  }
  // The encrypted evidence vault lives in IndexedDB.
  try {
    if (typeof indexedDB !== "undefined") indexedDB.deleteDatabase("safesignal_vault");
  } catch {
    // Ignore.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
