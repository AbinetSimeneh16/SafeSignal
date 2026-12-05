import { useEffect, useState } from "react";
import { CloudSun, Lock } from "lucide-react";
import { Alert } from "../../components/ui";
import { useT } from "../../i18n/LanguageContext";
import { PinInput } from "../emergency/PinSetup";
import { disableDisguise, enableDisguise, hasWipePin, isDisguiseOn, lockNow, onDisguiseChange } from "./disguise";

export default function DisguiseSettings() {
  const t = useT();
  const [on, setOn] = useState(isDisguiseOn);
  const [editing, setEditing] = useState(false);
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [wipePin, setWipePin] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => onDisguiseChange(() => setOn(isDisguiseOn())), []);

  async function handleEnable(event) {
    event.preventDefault();
    if (!/^\d{4,6}$/.test(pin)) return setError(t("vault.pinFormat"));
    if (pin !== pin2) return setError(t("vault.pinMismatch"));
    if (wipePin && !/^\d{4,6}$/.test(wipePin)) return setError(t("vault.pinFormat"));
    if (wipePin && wipePin === pin) return setError(t("noTrace.wipeSame"));
    await enableDisguise(pin, wipePin);
    setPin("");
    setPin2("");
    setWipePin("");
    setError(null);
    setEditing(false);
  }

  return (
    <div className="card">
      <h2 className="card-title">
        <CloudSun size={20} aria-hidden="true" />
        {t("disguise.title")}
      </h2>
      <p className="muted">{t("disguise.intro")}</p>

      {on ? (
        <div className="stack">
          <Alert variant="success">{t("disguise.on")}</Alert>
          {hasWipePin() && <p className="muted">{t("noTrace.wipeIsSet")}</p>}
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={lockNow}>
              <Lock size={18} aria-hidden="true" />
              {t("disguise.lockNow")}
            </button>
            <button type="button" className="btn btn-ghost" onClick={disableDisguise}>{t("disguise.disable")}</button>
          </div>
        </div>
      ) : editing ? (
        <form onSubmit={handleEnable} noValidate>
          <div className="pin-pair">
            <div className="field">
              <label className="field-label" htmlFor="disguise-pin">{t("disguise.pin")}</label>
              <PinInput id="disguise-pin" value={pin} onChange={setPin} />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="disguise-pin-2">{t("disguise.repeat")}</label>
              <PinInput id="disguise-pin-2" value={pin2} onChange={setPin2} />
            </div>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="disguise-wipe-pin">{t("noTrace.wipePin")}</label>
            <PinInput id="disguise-wipe-pin" value={wipePin} onChange={setWipePin} />
            <p className="field-hint">{t("noTrace.wipeHint")}</p>
          </div>
          {error && <p className="field-error" role="alert">{error}</p>}
          <div className="row">
            <button type="submit" className="btn btn-primary">{t("disguise.enable")}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>{t("analyzer.report.cancel")}</button>
          </div>
        </form>
      ) : (
        <>
          <p className="field-hint">{t("disguise.off")}</p>
          <button type="button" className="btn btn-secondary" onClick={() => setEditing(true)}>{t("disguise.enable")}</button>
        </>
      )}
    </div>
  );
}
