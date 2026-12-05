import { useEffect, useState } from "react";
import { LogOut, ShieldCheck, SlidersHorizontal, Trash2, UserCog } from "lucide-react";
import { Alert, PageHeader } from "../components/ui";
import { deleteAccountOnServer, getCurrentUser } from "../features/account/authApi";
import SignInCard from "../features/account/SignInCard";
import DisguiseSettings from "../features/disguise/DisguiseSettings";
import InstallApp from "../components/InstallApp";
import LeaveNoTrace from "../components/LeaveNoTrace";
import { useLanguage } from "../i18n/LanguageContext";
import { AUTO_DELETE_OPTIONS, clearAllLocalData, QUICK_EXIT_OPTIONS, useSettings } from "../services/settings";

const PRIVACY_POINTS = ["noSell", "minimum", "device", "anonymous", "delete"];

function Toggle({ id, checked, onChange, label, hint }) {
  return (
    <label className="toggle-row" htmlFor={id}>
      <span>
        <span className="toggle-label">{label}</span>
        {hint && <span className="field-hint block">{hint}</span>}
      </span>
      <input id={id} type="checkbox" role="switch" className="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

function DeleteAllData({ onDeleted }) {
  const { t } = useLanguage();
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const confirmWord = t("account.delete.word");

  async function handleDelete(event) {
    event.preventDefault();
    if (confirmText.trim().toUpperCase() !== confirmWord.toUpperCase()) {
      setError(t("account.delete.errorWord", { word: confirmWord }));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await deleteAccountOnServer();
      clearAllLocalData();
      onDeleted();
    } catch {
      setError(t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card danger-zone" onSubmit={handleDelete} noValidate>
      <h2 className="card-title">
        <Trash2 size={20} aria-hidden="true" />
        {t("account.delete.title")}
      </h2>
      <p>{t("account.delete.text")}</p>
      <ul className="advice-list">
        {["reports", "contacts", "community", "settings"].map((item) => (
          <li key={item}>{t(`account.delete.items.${item}`)}</li>
        ))}
      </ul>
      <p className="muted">{t("account.delete.warning")}</p>
      <div className="field">
        <label className="field-label" htmlFor="delete-confirm">{t("account.delete.confirm", { word: confirmWord })}</label>
        <input id="delete-confirm" className="input delete-input" value={confirmText} onChange={(event) => setConfirmText(event.target.value)} autoComplete="off" />
        {error && <span className="field-error">{error}</span>}
      </div>
      <button type="submit" className="btn btn-danger" disabled={busy}>
        <Trash2 size={18} aria-hidden="true" />
        {t("account.delete.submit")}
      </button>
    </form>
  );
}

export default function AccountPage() {
  const { t, language, setLanguage, languages } = useLanguage();
  const [settings, updateSettings] = useSettings();
  const [user, setUser] = useState(null);
  const [deleted, setDeleted] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getCurrentUser().then(({ user: current }) => setUser(current)).catch(() => setUser(null));
  }, []);

  function change(changes) {
    updateSettings(changes);
    setSaved(true);
  }

  return (
    <section className="stack-lg">
      <PageHeader icon={UserCog} title={t("modules.auth.title")} subtitle={t("modules.auth.subtitle")} />

      {deleted && <Alert variant="success" title={t("account.delete.doneTitle")}>{t("account.delete.doneText")}</Alert>}

      <div className="grid grid-2 align-start">
        <SignInCard user={user} onChanged={setUser} />

        <div className="card">
          <h2 className="card-title">
            <SlidersHorizontal size={20} aria-hidden="true" />
            {t("account.prefs.title")}
          </h2>
          <div className="field">
            <label className="field-label" htmlFor="pref-language">{t("lang.label")}</label>
            <select id="pref-language" className="select" value={language} onChange={(event) => setLanguage(event.target.value)}>
              {languages.map((option) => (
                <option key={option.code} value={option.code}>{option.label}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="pref-exit">
              <LogOut size={16} aria-hidden="true" className="inline-icon" /> {t("account.prefs.quickExit")}
            </label>
            <select id="pref-exit" className="select" value={settings.quickExit} onChange={(event) => change({ quickExit: event.target.value })}>
              {Object.keys(QUICK_EXIT_OPTIONS).map((option) => (
                <option key={option} value={option}>{t(`account.prefs.exitOptions.${option}`)}</option>
              ))}
            </select>
            <span className="field-hint">{t("account.prefs.quickExitHint")}</span>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">
          <ShieldCheck size={20} aria-hidden="true" />
          {t("account.privacy.title")}
        </h2>
        <p className="muted">{t("account.privacy.intro")}</p>

        <div className="toggle-list">
          <Toggle
            id="pref-share-incidents"
            checked={settings.shareIncidentsByDefault}
            onChange={(value) => change({ shareIncidentsByDefault: value })}
            label={t("account.privacy.shareIncidents")}
            hint={t("account.privacy.shareIncidentsHint")}
          />
          <Toggle
            id="pref-blur"
            checked={settings.blurSensitive}
            onChange={(value) => change({ blurSensitive: value })}
            label={t("account.privacy.blur")}
            hint={t("account.privacy.blurHint")}
          />
          <div className="toggle-row">
            <span>
              <label className="toggle-label" htmlFor="pref-auto-delete">{t("account.privacy.autoDelete")}</label>
              <span className="field-hint block">{t("account.privacy.autoDeleteHint")}</span>
            </span>
            <select
              id="pref-auto-delete"
              className="select select-inline"
              value={settings.autoDeleteDays}
              onChange={(event) => change({ autoDeleteDays: Number(event.target.value) })}
            >
              {AUTO_DELETE_OPTIONS.map((days) => (
                <option key={days} value={days}>
                  {days ? t("account.privacy.afterDays", { n: days }) : t("account.privacy.never")}
                </option>
              ))}
            </select>
          </div>
        </div>
        {saved && <p className="field-hint saved-note" role="status">{t("account.prefs.saved")}</p>}

        <h3 className="section-gap">{t("account.privacy.promiseTitle")}</h3>
        <ul className="privacy-list">
          {PRIVACY_POINTS.map((point) => (
            <li key={point}>
              <ShieldCheck size={18} aria-hidden="true" />
              <span>{t(`account.privacy.promise.${point}`)}</span>
            </li>
          ))}
        </ul>
      </div>

      <DisguiseSettings />
      <LeaveNoTrace />
      <InstallApp />

      <DeleteAllData
        onDeleted={() => {
          setUser(null);
          setDeleted(true);
          setSaved(false);
          window.scrollTo({ top: 0 });
        }}
      />
    </section>
  );
}
