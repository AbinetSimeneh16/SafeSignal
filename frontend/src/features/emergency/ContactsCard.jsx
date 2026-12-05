import { useState } from "react";
import { Trash2, UserPlus, Users } from "lucide-react";
import { Alert } from "../../components/ui";
import { useT } from "../../i18n/LanguageContext";
import { normalizePhone, normalizeUsername } from "../accountWatch/normalize";
import { addContact, CHANNELS, removeContact } from "./emergencyApi";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns { destination } or { error: translationKey }. */
function normalizeDestination(channel, value) {
  if (channel === "SMS") {
    const phone = normalizePhone(value);
    return phone ? { destination: phone } : { error: "analyzer.account.invalidPhone" };
  }
  if (channel === "TELEGRAM") {
    const username = normalizeUsername(value);
    return username ? { destination: `@${username}` } : { error: "emergency.contacts.errorTelegram" };
  }
  const email = value.trim().toLowerCase();
  return EMAIL_PATTERN.test(email) ? { destination: email } : { error: "emergency.contacts.errorEmail" };
}

const DESTINATION_LABEL = { SMS: "phone", TELEGRAM: "telegram", EMAIL: "email" };

export default function ContactsCard({ contacts, onChanged }) {
  const t = useT();
  const [form, setForm] = useState({ name: "", relationship: "", channel: "SMS", destination: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [invitedName, setInvitedName] = useState(null);
  const [showForm, setShowForm] = useState(contacts.length === 0);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = t("emergency.contacts.errorName");
    const { destination, error } = normalizeDestination(form.channel, form.destination);
    if (error) newErrors.destination = t(error);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSaving(true);
    try {
      await addContact({
        name: form.name.trim(),
        relationship: form.relationship.trim(),
        channel: form.channel,
        destination,
      });
      setInvitedName(form.name.trim());
      setForm({ name: "", relationship: "", channel: form.channel, destination: "" });
      setShowForm(false);
      onChanged();
    } catch {
      setErrors({ form: t("common.error") });
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(id) {
    await removeContact(id);
    onChanged();
  }

  return (
    <div className="card">
      <h2 className="card-title">
        <Users size={20} aria-hidden="true" />
        {t("emergency.contacts.title")}
      </h2>
      <p className="muted">{t("emergency.contacts.intro")}</p>

      {invitedName && contacts.some((contact) => contact.name === invitedName && contact.status === "PENDING") && <Alert variant="info">{t("emergency.contacts.invited", { name: invitedName })}</Alert>}

      {contacts.length === 0 ? (
        <p className="muted contact-empty">{t("emergency.contacts.none")}</p>
      ) : (
        <ul className="contact-list">
          {contacts.map((contact) => (
            <li key={contact.id} className="contact-item">
              <div>
                <strong>{contact.name}</strong>
                {contact.relationship && <span className="muted"> · {contact.relationship}</span>}
                <div className="muted contact-destination">
                  {t(`emergency.contacts.channels.${contact.channel}`)}: {contact.destination}
                </div>
                <span className={`badge ${contact.status === "ACCEPTED" ? "badge-low" : "badge-medium"}`}>
                  {t(`emergency.contacts.status.${contact.status}`)}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => handleRemove(contact.id)}
                aria-label={`${t("emergency.contacts.remove")}: ${contact.name}`}
              >
                <Trash2 size={16} aria-hidden="true" />
                {t("emergency.contacts.remove")}
              </button>
            </li>
          ))}
        </ul>
      )}

      {!showForm ? (
        <button type="button" className="btn btn-secondary" onClick={() => { setShowForm(true); setInvitedName(null); }}>
          <UserPlus size={18} aria-hidden="true" />
          {t("emergency.contacts.addAnother")}
        </button>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="contact-form">
          <div className="grid grid-2 tight">
            <div className="field">
              <label className="field-label" htmlFor="contact-name">{t("emergency.contacts.name")}</label>
              <input id="contact-name" className="input" value={form.name} onChange={update("name")} autoComplete="off" />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>
            <div className="field">
              <label className="field-label" htmlFor="contact-relationship">{t("emergency.contacts.relationship")}</label>
              <input
                id="contact-relationship"
                className="input"
                value={form.relationship}
                onChange={update("relationship")}
                placeholder={t("emergency.contacts.relationshipPlaceholder")}
                autoComplete="off"
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="contact-channel">{t("emergency.contacts.channel")}</label>
              <select id="contact-channel" className="select" value={form.channel} onChange={update("channel")}>
                {CHANNELS.map((channel) => (
                  <option key={channel} value={channel}>
                    {t(`emergency.contacts.channels.${channel}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="contact-destination">
                {t(`emergency.contacts.${DESTINATION_LABEL[form.channel]}`)}
              </label>
              <input
                id="contact-destination"
                className="input"
                value={form.destination}
                onChange={update("destination")}
                inputMode={form.channel === "SMS" ? "tel" : form.channel === "EMAIL" ? "email" : "text"}
                autoComplete="off"
              />
              {errors.destination && <span className="field-error">{errors.destination}</span>}
            </div>
          </div>
          {errors.form && <Alert variant="danger">{errors.form}</Alert>}
          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <UserPlus size={18} aria-hidden="true" />
              {t("emergency.contacts.add")}
            </button>
            {contacts.length > 0 && (
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
                {t("analyzer.report.cancel")}
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
