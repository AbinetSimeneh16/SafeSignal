import { useEffect } from "react";
import { lockNow } from "../features/disguise/disguise";
import { getQuickExitUrl } from "../services/settings";

/** Two Esc presses within this many milliseconds trigger the exit. */
const DOUBLE_PRESS_MS = 600;

/**
 * Leave SafeSignal immediately.
 * 1. Hide the page at once so nothing stays visible while the next page loads.
 * 2. Clear sessionStorage (teammates: keep sensitive drafts there, not in localStorage).
 * 3. Replace the current history entry so pressing Back does not return here.
 */
export function quickExit() {
  try {
    document.documentElement.style.visibility = "hidden";
    document.title = "Weather";
  } catch {
    // Ignore; leaving the page is what matters.
  }
  try {
    lockNow(); // if disguise mode is on, coming back shows the weather page
  } catch {
    // ignore
  }
  try {
    sessionStorage.clear();
  } catch {
    // Storage may be blocked; still leave.
  }
  // The neutral page is chosen on My Account (weather, news or recipes).
  window.location.replace(getQuickExitUrl());
}

/** Listens for a double Esc press anywhere on the site and triggers quickExit(). */
export function useQuickExitShortcut() {
  useEffect(() => {
    let lastPress = 0;

    function handleKeyDown(event) {
      if (event.key !== "Escape" || event.repeat) return;
      const now = Date.now();
      if (now - lastPress <= DOUBLE_PRESS_MS) {
        quickExit();
      }
      lastPress = now;
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
}
