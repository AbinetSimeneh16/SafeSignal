import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { useT } from "../i18n/LanguageContext";
import { canInstall, isInstalled, onInstallChange, promptInstall } from "../services/pwa";

/** Card on My Account: install SafeSignal as a "Weather" app that also works offline. */
export default function InstallApp() {
  const t = useT();
  const [available, setAvailable] = useState(canInstall());
  const installed = isInstalled();

  useEffect(() => onInstallChange(() => setAvailable(canInstall())), []);

  return (
    <section className="card stack">
      <h2>{t("offline.installTitle")}</h2>
      <p className="muted">{t("offline.installText")}</p>
      {installed ? (
        <p className="badge badge-low">{t("offline.installed")}</p>
      ) : available ? (
        <button type="button" className="btn btn-primary" onClick={promptInstall}>
          <Download size={18} aria-hidden="true" />
          {t("offline.installButton")}
        </button>
      ) : (
        <p className="muted">{t("offline.installManual")}</p>
      )}
    </section>
  );
}
