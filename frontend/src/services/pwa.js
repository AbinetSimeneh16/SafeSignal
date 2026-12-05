/**
 * "Install as app": lets the browser add SafeSignal to the home screen.
 * The installed app is named "Weather" with a sun icon, so it doesn't stand out on the phone.
 */
let deferredPrompt = null;
const EVENT = "safesignal-install-changed";

export function setupInstall() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    window.dispatchEvent(new Event(EVENT));
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    window.dispatchEvent(new Event(EVENT));
  });
}

export function canInstall() {
  return Boolean(deferredPrompt);
}

export function isInstalled() {
  return window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

export async function promptInstall() {
  if (!deferredPrompt) return false;
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice.catch(() => null);
  deferredPrompt = null;
  window.dispatchEvent(new Event(EVENT));
  return choice?.outcome === "accepted";
}

export function onInstallChange(callback) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}
