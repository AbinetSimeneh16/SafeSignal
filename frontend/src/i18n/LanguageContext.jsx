import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_LANGUAGE, LANGUAGES, translations } from "./translations";

const STORAGE_KEY = "safesignal_language";
const LanguageContext = createContext(null);

function readSavedLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && translations[saved]) return saved;
  } catch {
    // Storage can be blocked (private mode); fall back to the default.
  }
  return DEFAULT_LANGUAGE;
}

function lookup(dictionary, key) {
  return key.split(".").reduce((node, part) => (node == null ? undefined : node[part]), dictionary);
}

function interpolate(text, values) {
  if (!values) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in values ? String(values[name]) : match));
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(readSavedLanguage);

  const setLanguage = useCallback((code) => {
    if (!translations[code]) return;
    setLanguageState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Ignore storage errors; the choice still applies for this visit.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  /**
   * t("home.title") → translated text in the current language.
   * Falls back to English, then to the key itself, so missing text is easy to spot.
   */
  const t = useCallback(
    (key, values) => {
      const text = lookup(translations[language], key) ?? lookup(translations[DEFAULT_LANGUAGE], key);
      if (typeof text !== "string") return key;
      return interpolate(text, values);
    },
    [language]
  );

  /**
   * tr("guides.items.blackmail.sections") → lists/objects (e.g. guide steps) in the current
   * language, falling back to English.
   */
  const tr = useCallback(
    (key) => lookup(translations[language], key) ?? lookup(translations[DEFAULT_LANGUAGE], key),
    [language]
  );

  const value = useMemo(() => ({ language, setLanguage, t, tr, languages: LANGUAGES }), [language, setLanguage, t, tr]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside <LanguageProvider>");
  }
  return context;
}

/** Shortcut when a component only needs the t() function. */
export function useT() {
  return useLanguage().t;
}
