import { useEffect, useState } from "react";
import { AlarmClock, BellRing, CheckCircle2, Plus } from "lucide-react";
import { useT } from "../../i18n/LanguageContext";
import { cancelCheckin, confirmSafe, dismissFinishedCheckin, extendCheckin, EXTEND_MINUTES } from "./emergencyApi";
import { PinInput } from "./PinSetup";

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

function formatCountdown(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value) => String(value).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}

function formatClock(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/** "active" → before the deadline; "overdue" → in the extra time; "alerted" → contact was alerted. */
function getPhase(checkin, now) {
  if (checkin.status === "ALERTED") return "alerted";
  const deadline = new Date(checkin.scheduled_at).getTime();
  if (now < deadline) return "active";
  if (now < deadline + checkin.grace_period_minutes * 60000) return "overdue";
  return "alerted";
}

export default function ActiveCheckin({ checkin, contact, isDemo, onChanged, onFinished }) {
  const t = useT();
  const now = useNow();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const phase = getPhase(checkin, now);
  const deadline = new Date(checkin.scheduled_at).getTime();
  const alertAt = deadline + checkin.grace_period_minutes * 60000;
  const contactName = contact?.name || "—";

  // When time runs out, ask the server (or demo) for the latest status.
  useEffect(() => {
    if (phase === "alerted" && checkin.status === "ACTIVE") onChanged();
  }, [phase, checkin.status, onChanged]);

  async function finish(action) {
    if (!/^\d{4,6}$/.test(pin)) {
      setError(t("emergency.active.wrongPin"));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const call = action === "cancel" ? cancelCheckin : confirmSafe;
      await call(checkin.id, pin);
      setPin("");
      // Same message for the safe PIN and the emergency PIN.
      onFinished(action === "cancel" ? t("emergency.active.cancelled") : t("emergency.active.confirmed"));
    } catch (err) {
      setError(err.translationKey ? t(err.translationKey) : t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  async function handleExtend() {
    setBusy(true);
    try {
      await extendCheckin(checkin.id, EXTEND_MINUTES);
      onChanged();
    } finally {
      setBusy(false);
    }
  }

  async function handleDismiss() {
    await dismissFinishedCheckin(isDemo, checkin.id);
    onChanged();
  }

  if (phase === "alerted") {
    return (
      <section className="card checkin-card checkin-alerted" aria-live="assertive">
        <h2 className="card-title">
          <BellRing size={22} aria-hidden="true" />
          {t("emergency.active.alertedTitle", { name: contactName })}
        </h2>
        <p>{t("emergency.active.alertedText")}</p>
        <button type="button" className="btn btn-secondary" onClick={handleDismiss}>
          {t("emergency.active.newCheckin")}
        </button>
      </section>
    );
  }

  const overdue = phase === "overdue";

  return (
    <section className={`card checkin-card ${overdue ? "checkin-overdue" : ""}`} aria-live="polite">
      <div className="checkin-top">
        <div>
          <h2 className="card-title">
            <AlarmClock size={22} aria-hidden="true" />
            {overdue ? t("emergency.active.overdueTitle") : t("emergency.active.title")}
          </h2>
          <p className="muted">
            {overdue
              ? t("emergency.active.overdueText", { name: contactName, time: formatCountdown(alertAt - now) })
              : t("emergency.active.until", { time: formatClock(checkin.scheduled_at) })}
          </p>
          <p className="muted">{t("emergency.active.contactLabel", { name: contactName })}</p>
        </div>
        <div className="countdown" role="timer" aria-label={t("emergency.active.remaining")}>
          <span className="countdown-label">{t("emergency.active.remaining")}</span>
          <span className="countdown-value">{formatCountdown((overdue ? alertAt : deadline) - now)}</span>
        </div>
      </div>

      <div className="checkin-actions">
        <div className="field pin-field">
          <label className="field-label" htmlFor="checkin-pin">{t("emergency.active.pinLabel")}</label>
          <PinInput id="checkin-pin" value={pin} onChange={setPin} invalid={Boolean(error)} />
          {error && <span className="field-error" role="alert">{error}</span>}
        </div>
        <div className="row">
          <button type="button" className="btn btn-primary btn-lg" onClick={() => finish("confirm")} disabled={busy}>
            <CheckCircle2 size={20} aria-hidden="true" />
            {t("emergency.active.safeButton")}
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleExtend} disabled={busy}>
            <Plus size={18} aria-hidden="true" />
            {t("emergency.active.extend")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => finish("cancel")} disabled={busy}>
            {t("emergency.active.cancel")}
          </button>
        </div>
      </div>
    </section>
  );
}
