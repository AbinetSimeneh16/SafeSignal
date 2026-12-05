import { useState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { Alert } from "../../components/ui";
import { useT } from "../../i18n/LanguageContext";
import { savePins } from "./emergencyApi";

const PIN_PATTERN = /^\d{4,6}$/;

export function PinInput({ id, value, onChange, invalid, describedBy }) {
  return (
    <input
      id={id}
      className="input pin-input"
      type="password"
      inputMode="numeric"
      autoComplete="off"
      maxLength={6}
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
    />
  );
}

export default function PinSetup({ hasPins, onSaved }) {
  const t = useT();
  const [editing, setEditing] = useState(!hasPins);
  const [values, setValues] = useState({ safe: "", safe2: "", duress: "", duress2: "" });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const update = (field) => (value) => setValues((current) => ({ ...current, [field]: value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const { safe, safe2, duress, duress2 } = values;
    if (!PIN_PATTERN.test(safe) || !PIN_PATTERN.test(duress)) return setError(t("emergency.pins.errorFormat"));
    if (safe !== safe2 || duress !== duress2) return setError(t("emergency.pins.errorMatch"));
    if (safe === duress) return setError(t("emergency.pins.errorSame"));

    setError(null);
    setSaving(true);
    try {
      await savePins(safe, duress);
      setValues({ safe: "", safe2: "", duress: "", duress2: "" });
      setEditing(false);
      setJustSaved(true);
      onSaved();
    } catch {
      setError(t("common.error"));
    } finally {
      setSaving(false);
    }
  }

  if (!editing) {
    return (
      <div className="card">
        <h2 className="card-title">
          <KeyRound size={20} aria-hidden="true" />
          {t("emergency.pins.title")}
        </h2>
        {justSaved ? (
          <Alert variant="success">{t("emergency.pins.saved")}</Alert>
        ) : (
          <p className="row">
            <ShieldCheck size={18} aria-hidden="true" className="text-success" />
            {t("emergency.pins.isSet")}
          </p>
        )}
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditing(true); setJustSaved(false); }}>
          {t("emergency.pins.change")}
        </button>
      </div>
    );
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2 className="card-title">
        <KeyRound size={20} aria-hidden="true" />
        {t("emergency.pins.title")}
      </h2>
      <p className="muted">{t("emergency.pins.intro")}</p>

      <fieldset className="pin-group">
        <legend>{t("emergency.pins.safe")}</legend>
        <p className="field-hint" id="safe-pin-hint">{t("emergency.pins.safeHint")}</p>
        <div className="pin-pair">
          <div className="field">
            <label className="field-label" htmlFor="safe-pin">{t("emergency.pins.enter")}</label>
            <PinInput id="safe-pin" value={values.safe} onChange={update("safe")} describedBy="safe-pin-hint" />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="safe-pin-2">{t("emergency.pins.repeat")}</label>
            <PinInput id="safe-pin-2" value={values.safe2} onChange={update("safe2")} />
          </div>
        </div>
      </fieldset>

      <fieldset className="pin-group pin-group-duress">
        <legend>{t("emergency.pins.duress")}</legend>
        <p className="field-hint" id="duress-pin-hint">{t("emergency.pins.duressHint")}</p>
        <div className="pin-pair">
          <div className="field">
            <label className="field-label" htmlFor="duress-pin">{t("emergency.pins.enter")}</label>
            <PinInput id="duress-pin" value={values.duress} onChange={update("duress")} describedBy="duress-pin-hint" />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="duress-pin-2">{t("emergency.pins.repeat")}</label>
            <PinInput id="duress-pin-2" value={values.duress2} onChange={update("duress2")} />
          </div>
        </div>
      </fieldset>

      {error && <p className="field-error" role="alert">{error}</p>}

      <div className="row">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {t("emergency.pins.save")}
        </button>
        {hasPins && (
          <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>
            {t("analyzer.report.cancel")}
          </button>
        )}
      </div>
    </form>
  );
}
