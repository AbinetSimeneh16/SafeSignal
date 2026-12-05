import { useState } from "react";
import { Footprints } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { isStealthOn, setStealth } from "../services/stealth";

/** My Account card: stealth history mode and a checklist for leaving no trace. */
export default function LeaveNoTrace() {
  const { t, tr } = useLanguage();
  const [on, setOn] = useState(isStealthOn);

  function toggle(event) {
    const value = event.target.checked;
    setStealth(value);
    setOn(value);
    // Restart on the home page so the new mode applies from a clean history entry.
    window.location.replace("/");
  }

  return (
    <section className="card stack">
      <h2 className="card-title">
        <Footprints size={20} aria-hidden="true" />
        {t("noTrace.title")}
      </h2>
      <p className="muted">{t("noTrace.intro")}</p>
      <label className="checkbox">
        <input type="checkbox" checked={on} onChange={toggle} />
        <span>
          <strong>{t("noTrace.stealth")}</strong>
          <span className="muted block">{t("noTrace.stealthHint")}</span>
        </span>
      </label>
      <h3>{t("noTrace.checklistTitle")}</h3>
      <ul className="check-list">
        {tr("noTrace.checklist").map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
