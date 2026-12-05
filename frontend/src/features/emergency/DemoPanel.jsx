import { FlaskConical } from "lucide-react";
import { useT } from "../../i18n/LanguageContext";
import { demoControls } from "./emergencyApi";

/**
 * Presenter-only controls that simulate the server and the trusted contact.
 * Only shown in demo mode. It is collapsed by default so it isn't noticed by someone looking at the screen.
 */
export default function DemoPanel({ contacts, checkin, log, onChanged }) {
  const t = useT();
  const pending = contacts.filter((contact) => contact.status === "PENDING");
  const active = checkin?.status === "ACTIVE";

  async function run(action) {
    await action();
    onChanged();
  }

  return (
    <details className="demo-panel">
      <summary>
        <FlaskConical size={16} aria-hidden="true" />
        {t("emergency.demoPanel.title")}
      </summary>
      <p className="field-hint">{t("emergency.demoPanel.explain")}</p>

      <div className="row demo-buttons">
        {pending.map((contact) => (
          <button key={contact.id} type="button" className="btn btn-sm btn-secondary" onClick={() => run(() => demoControls.acceptContact(contact.id))}>
            {t("emergency.demoPanel.accept", { name: contact.name })}
          </button>
        ))}
        {active && (
          <>
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => run(() => demoControls.skipTime("deadline"))}>
              {t("emergency.demoPanel.skip")}
            </button>
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => run(() => demoControls.skipTime("grace"))}>
              {t("emergency.demoPanel.skipGrace")}
            </button>
          </>
        )}
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => run(demoControls.reset)}>
          {t("emergency.demoPanel.reset")}
        </button>
      </div>

      <h3>{t("emergency.demoPanel.log")}</h3>
      {log.length === 0 ? (
        <p className="muted">{t("emergency.demoPanel.logEmpty")}</p>
      ) : (
        <ul className="demo-log">
          {log.map((entry) => (
            <li key={entry.id} className={entry.kind === "alert" ? "is-alert" : ""}>
              <time>{new Date(entry.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</time>
              <span>{entry.text}</span>
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}
