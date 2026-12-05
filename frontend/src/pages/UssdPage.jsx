import { useState } from "react";
import { PhoneCall, PhoneOff, Send } from "lucide-react";
import { Alert, PageHeader } from "../components/ui";
import { useLanguage } from "../i18n/LanguageContext";
import { apiUrl } from "../services/api";

const SERVICE_CODE = "*920#"; // demo code; the real short code comes from the USSD gateway / mobile operator
const DEMO_PHONE = "+251900000000";

/**
 * On-screen basic-phone simulator for the USSD menu (/api/ussd/).
 * Shows judges and partners how a woman with a basic phone uses SafeSignal with no internet.
 */
export default function UssdPage() {
  const { t, tr } = useLanguage();
  const [screen, setScreen] = useState(null); // text shown on the phone
  const [answers, setAnswers] = useState([]);
  const [input, setInput] = useState("");
  const [ended, setEnded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(nextAnswers) {
    setBusy(true);
    setError("");
    try {
      const body = new URLSearchParams({
        sessionId: "simulator",
        serviceCode: SERVICE_CODE,
        phoneNumber: DEMO_PHONE,
        text: nextAnswers.join("*"),
      });
      const response = await fetch(apiUrl("/ussd/"), { method: "POST", body });
      const text = await response.text();
      if (!response.ok) throw new Error(text);
      setAnswers(nextAnswers);
      setScreen(text.replace(/^(CON|END) /, ""));
      setEnded(text.startsWith("END"));
      setInput("");
    } catch {
      setError(t("ussd.offline"));
    } finally {
      setBusy(false);
    }
  }

  function dial() {
    setEnded(false);
    send([]);
  }

  function hangUp() {
    setScreen(null);
    setAnswers([]);
    setEnded(false);
    setInput("");
  }

  function submit(event) {
    event.preventDefault();
    if (!input.trim() || ended) return;
    send([...answers, input.trim()]);
  }

  return (
    <div className="stack">
      <PageHeader title={t("ussd.title")} subtitle={t("ussd.subtitle")} />
      <div className="ussd-layout">
        <div className="feature-phone" aria-label={t("ussd.phoneLabel")}>
          <div className="feature-phone-screen" aria-live="polite">
            {screen === null ? (
              <p className="feature-phone-idle">{SERVICE_CODE}</p>
            ) : (
              <pre className="feature-phone-text">{screen}</pre>
            )}
          </div>
          {screen !== null && !ended && (
            <form className="feature-phone-input" onSubmit={submit}>
              <label htmlFor="ussd-input" className="visually-hidden">{t("ussd.placeholder")}</label>
              <input
                id="ussd-input"
                inputMode="numeric"
                autoComplete="off"
                value={input}
                onChange={(event) => setInput(event.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
                placeholder={t("ussd.placeholder")}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                <Send size={16} aria-hidden="true" />
                {t("ussd.send")}
              </button>
            </form>
          )}
          <div className="feature-phone-keys">
            <button type="button" className="btn btn-call" onClick={dial} disabled={busy}>
              <PhoneCall size={18} aria-hidden="true" />
              {t("ussd.dial", { code: SERVICE_CODE })}
            </button>
            <button type="button" className="btn btn-hangup" onClick={hangUp}>
              <PhoneOff size={18} aria-hidden="true" />
              {t("ussd.cancel")}
            </button>
          </div>
        </div>
        <section className="card stack">
          <h2>{t("ussd.howTitle")}</h2>
          <ul className="check-list">
            {tr("ussd.points").map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p className="muted">{t("ussd.codeNote")}</p>
        </section>
      </div>
      {error && <Alert variant="warning">{error}</Alert>}
    </div>
  );
}
