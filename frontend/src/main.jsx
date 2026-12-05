import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, MemoryRouter } from "react-router-dom";
import App from "./App.jsx";
import { LanguageProvider } from "./i18n/LanguageContext.jsx";
import "./index.css";
import { startOutboxSync } from "./services/outbox";
import { setupInstall } from "./services/pwa";
import { isStealthOn } from "./services/stealth";

// Stealth mode: keep pages out of the browser history and the address bar at "/".
const stealth = isStealthOn();
const startPath = window.location.pathname + window.location.search;
if (stealth && startPath !== "/") window.history.replaceState(null, "", "/");
const Router = stealth ? MemoryRouter : BrowserRouter;
const routerProps = stealth ? { initialEntries: [startPath] } : {};

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <LanguageProvider>
      <Router {...routerProps}>
        <App />
      </Router>
    </LanguageProvider>
  </StrictMode>
);

// Offline support: the built app (not the dev server) works without internet after the first visit.
if (import.meta.env.PROD && "serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}
setupInstall();
startOutboxSync();
