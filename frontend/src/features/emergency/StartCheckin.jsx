import { useState } from "react";
import { MapPin, Timer } from "lucide-react";
import { Alert } from "../../components/ui";
import { useT } from "../../i18n/LanguageContext";
import { DURATION_OPTIONS, GRACE_OPTIONS, startCheckin } from "./emergencyApi";

function getLocation() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          latitude: Number(position.coords.latitude.toFixed(5)),
          longitude: Number(position.coords.longitude.toFixed(5)),
        }),
      () => resolve(null),
      { timeout: 8000, maximumAge: 60000 }
    );
  });
}

export function durationLabel(t, minutes) {
  if (minutes < 60) return t("emergency.start.minutes", { n: minutes });
  return minutes === 60 ? t("emergency.start.hour") : t("emergency.start.hours", { n: minutes / 60 });
}

export default function StartCheckin({ contacts, hasPins, onStarted }) {
  const t = useT();
  const accepted = contacts.filter((contact) => contact.status === "ACCEPTED");
  const [contactId, setContactId] = useState("");
  const [minutes, setMinutes] = useState(60);
  const [grace, setGrace] = useState(10);
  const [message, setMessage] = useState("");
  const [shareLocation, setShareLocation] = useState(false);
  const [starting, setStarting] = useState(false);
  const [notice, setNotice] = useState(null);

  const selectedContactId = accepted.some((contact) => contact.id === contactId) ? contactId : accepted[0]?.id || "";
  const blockedReason = !hasPins ? t("emergency.start.needPins") : accepted.length === 0 ? t("emergency.start.noAccepted") : null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (blockedReason) return;
    setStarting(true);
    setNotice(null);
    try {
      const location = shareLocation ? await getLocation() : null;
      await startCheckin({
        contact_id: selectedContactId,
        scheduled_at: new Date(Date.now() + minutes * 60000).toISOString(),
        grace_period_minutes: grace,
        message: message.trim(),
        share_location: Boolean(location),
        location,
      });
      setMessage("");
      onStarted(shareLocation && !location ? t("emergency.start.locationDenied") : null);
    } catch {
      setNotice(t("common.error"));
    } finally {
      setStarting(false);
    }
  }

  return (
    <form className="card start-card" onSubmit={handleSubmit} noValidate>
      <h2 className="card-title">
        <Timer size={20} aria-hidden="true" />
        {t("emergency.start.title")}
      </h2>
      <p className="muted">{t("emergency.start.intro")}</p>

      {blockedReason && <Alert variant="info">{blockedReason}</Alert>}

      <fieldset disabled={Boolean(blockedReason)} className="plain-fieldset">
        <div className="field">
          <span className="field-label" id="duration-label">{t("emergency.start.duration")}</span>
          <div className="option-chips" role="radiogroup" aria-labelledby="duration-label">
            {DURATION_OPTIONS.map((option) => (
              <label key={option} className={minutes === option ? "option-chip selected" : "option-chip"}>
                <input
                  type="radio"
                  name="duration"
                  value={option}
                  checked={minutes === option}
                  onChange={() => setMinutes(option)}
                />
                {durationLabel(t, option)}
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-2 tight">
          <div className="field">
            <label className="field-label" htmlFor="checkin-contact">{t("emergency.start.contact")}</label>
            <select
              id="checkin-contact"
              className="select"
              value={selectedContactId}
              onChange={(event) => setContactId(event.target.value)}
            >
              {accepted.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="checkin-grace">{t("emergency.start.grace")}</label>
            <select id="checkin-grace" className="select" value={grace} onChange={(event) => setGrace(Number(event.target.value))}>
              {GRACE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t("emergency.start.minutes", { n: option })}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="checkin-message">{t("emergency.start.message")}</label>
          <textarea
            id="checkin-message"
            className="textarea textarea-sm"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={t("emergency.start.messagePlaceholder")}
            maxLength={300}
          />
        </div>

        <label className="checkbox field">
          <input type="checkbox" checked={shareLocation} onChange={(event) => setShareLocation(event.target.checked)} />
          <span>
            <span className="row-inline">
              <MapPin size={16} aria-hidden="true" />
              {t("emergency.start.location")}
            </span>
            <span className="field-hint block">{t("emergency.start.locationHint")}</span>
          </span>
        </label>

        {notice && <Alert variant="warning">{notice}</Alert>}

        <button type="submit" className="btn btn-primary btn-lg" disabled={starting}>
          <Timer size={18} aria-hidden="true" />
          {t("emergency.start.submit")}
        </button>
      </fieldset>
    </form>
  );
}
