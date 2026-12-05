import { useState } from "react";
import { FileText, Send, ShieldCheck } from "lucide-react";
import { Alert } from "../../components/ui";
import { useT } from "../../i18n/LanguageContext";
import { useSettings } from "../../services/settings";
import { AREAS, INCIDENT_CATEGORIES, submitIncident } from "./incidentsApi";

/** Value for <input type="datetime-local"> in local time. */
function toLocalInput(date) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

const MIN_DESCRIPTION = 10;

export default function IncidentForm({ onSubmitted, onOpenReport }) {
  const t = useT();
  const [settings] = useSettings();
  const emptyForm = () => ({
    category: "VERBAL_HARASSMENT",
    area: "BOLE",
    landmark: "",
    when: toLocalInput(new Date()),
    description: "",
    share: settings.shareIncidentsByDefault,
  });
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null); // { shared }

  const update = (field) => (event) =>
    setForm((current) => ({
      ...current,
      [field]: event.target.type === "checkbox" ? event.target.checked : event.target.value,
    }));

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = {};
    if (form.description.trim().length < MIN_DESCRIPTION) newErrors.description = t("incidents.form.errorDescription");
    const when = new Date(form.when);
    if (!form.when || Number.isNaN(when.getTime()) || when.getTime() > Date.now() + 60000) {
      newErrors.when = t("incidents.form.errorWhen");
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSaving(true);
    try {
      const result = await submitIncident({
        category: form.category,
        area_name: form.area,
        location_description: form.landmark.trim(),
        description: form.description.trim(),
        incident_date: when.toISOString(),
        visibility: form.share ? "COMMUNITY" : "PRIVATE",
      });
      setDone({ shared: form.share, queued: Boolean(result.queued) });
      setForm(emptyForm());
      onSubmitted?.();
    } catch {
      setErrors({ form: t("common.error") });
    } finally {
      setSaving(false);
    }
  }

  if (done) {
    return (
      <div className="card stack">
        <Alert variant="success" title={t(done.queued ? "offline.savedTitle" : "incidents.form.successTitle")}>
          {done.queued ? t("offline.savedText") : done.shared ? t("incidents.form.successShared") : t("incidents.form.successPrivate")}
        </Alert>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={onOpenReport}>
            <FileText size={18} aria-hidden="true" />
            {t("incidents.form.toReport")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setDone(null)}>
            {t("incidents.form.another")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <p className="muted hint-with-icon">
        <ShieldCheck size={16} aria-hidden="true" />
        {t("incidents.form.intro")}
      </p>

      <div className="grid grid-2 tight">
        <div className="field">
          <label className="field-label" htmlFor="incident-category">{t("incidents.form.category")}</label>
          <select id="incident-category" className="select" value={form.category} onChange={update("category")}>
            {INCIDENT_CATEGORIES.map((category) => (
              <option key={category} value={category}>{t(`incidents.categories.${category}`)}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="incident-when">{t("incidents.form.when")}</label>
          <input
            id="incident-when"
            type="datetime-local"
            className="input"
            value={form.when}
            max={toLocalInput(new Date())}
            onChange={update("when")}
          />
          {errors.when && <span className="field-error">{errors.when}</span>}
        </div>
        <div className="field">
          <label className="field-label" htmlFor="incident-area">{t("incidents.form.area")}</label>
          <select id="incident-area" className="select" value={form.area} onChange={update("area")}>
            {AREAS.map((area) => (
              <option key={area} value={area}>{t(`incidents.areas.${area}`)}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="incident-landmark">{t("incidents.form.landmark")}</label>
          <input
            id="incident-landmark"
            className="input"
            value={form.landmark}
            onChange={update("landmark")}
            placeholder={t("incidents.form.landmarkPlaceholder")}
            aria-describedby="landmark-hint"
            maxLength={120}
          />
          <span id="landmark-hint" className="field-hint">{t("incidents.form.landmarkHint")}</span>
        </div>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="incident-description">{t("incidents.form.description")}</label>
        <textarea
          id="incident-description"
          className="textarea"
          value={form.description}
          onChange={update("description")}
          aria-describedby="description-hint"
          maxLength={2000}
        />
        <span id="description-hint" className="field-hint">{t("incidents.form.descriptionHint")}</span>
        {errors.description && <span className="field-error">{errors.description}</span>}
      </div>

      <label className="checkbox field">
        <input type="checkbox" checked={form.share} onChange={update("share")} />
        <span>
          {t("incidents.form.share")}
          <span className="field-hint block">{t("incidents.form.shareHint")}</span>
        </span>
      </label>

      {errors.form && <Alert variant="danger">{errors.form}</Alert>}

      <button type="submit" className="btn btn-primary" disabled={saving}>
        <Send size={18} aria-hidden="true" />
        {t("incidents.form.submit")}
      </button>
    </form>
  );
}
