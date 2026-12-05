import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, Lock, LockOpen, NotebookPen, ShieldCheck, Trash2 } from "lucide-react";
import { Alert, Spinner } from "../../components/ui";
import { useLanguage } from "../../i18n/LanguageContext";
import { PinInput } from "../emergency/PinSetup";
import {
  addItem,
  createVault,
  deleteItem,
  hasVault,
  imageFileToDataUrl,
  isSupported,
  isUnlocked,
  listItems,
  lockVault,
  unlockVault,
} from "./vaultStore";

const PIN_PATTERN = /^\d{4,6}$/;
const AUTO_LOCK_MS = 10 * 60 * 1000;

function formatDate(iso, language) {
  try {
    return new Date(iso).toLocaleString(language === "en" ? "en-GB" : `${language}-ET`, { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return iso;
  }
}

/**
 * The evidence vault. Calls onChange(items, selectedIds) so the evidence report can include them.
 */
export default function VaultPanel({ onChange }) {
  const { t, language } = useLanguage();
  const [state, setState] = useState("loading"); // loading | unsupported | new | locked | open
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [error, setError] = useState(null);
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [adding, setAdding] = useState(null); // null | "image" | "note"
  const [draft, setDraft] = useState({ title: "", note: "", link: "", image: null });
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const refresh = useCallback(async () => {
    const list = await listItems();
    setItems(list);
    const ids = new Set(list.map((item) => item.id));
    setSelected(ids);
    onChange?.(list, ids);
  }, [onChange]);

  useEffect(() => {
    if (!isSupported()) {
      setState("unsupported");
      return undefined;
    }
    hasVault()
      .then(async (exists) => {
        if (!exists) setState("new");
        else if (isUnlocked()) {
          setState("open");
          await refresh();
        } else setState("locked");
      })
      .catch(() => setState("unsupported"));
    // Leaving this page locks the vault.
    return () => {
      lockVault();
      onChange?.([], new Set());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-lock after a while.
  useEffect(() => {
    if (state !== "open") return undefined;
    const timer = setTimeout(() => {
      lockVault();
      setItems([]);
      onChange?.([], new Set());
      setState("locked");
    }, AUTO_LOCK_MS);
    return () => clearTimeout(timer);
  }, [state, items, onChange]);

  async function handleCreate(event) {
    event.preventDefault();
    if (!PIN_PATTERN.test(pin)) return setError(t("vault.pinFormat"));
    if (pin !== pin2) return setError(t("vault.pinMismatch"));
    setBusy(true);
    setError(null);
    await createVault(pin);
    setPin("");
    setPin2("");
    setBusy(false);
    setState("open");
    await refresh();
  }

  async function handleUnlock(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const ok = await unlockVault(pin);
    setBusy(false);
    setPin("");
    if (!ok) return setError(t("vault.wrongPin"));
    setState("open");
    await refresh();
  }

  function handleLock() {
    lockVault();
    setItems([]);
    onChange?.([], new Set());
    setState("locked");
  }

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const image = await imageFileToDataUrl(file);
      setDraft((current) => ({ ...current, image, title: current.title || file.name }));
      setError(null);
    } catch {
      setError(t("vault.imageTooBig"));
    }
  }

  async function handleSave(event) {
    event.preventDefault();
    if (adding === "image" && !draft.image) return;
    if (adding === "note" && !draft.note.trim() && !draft.link.trim()) return;
    setBusy(true);
    try {
      await addItem({
        type: adding,
        title: draft.title.trim(),
        note: draft.note.trim(),
        link: draft.link.trim(),
        image: adding === "image" ? draft.image : null,
      });
      setDraft({ title: "", note: "", link: "", image: null });
      setAdding(null);
      await refresh();
    } catch {
      setError(t("vault.imageTooBig"));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id) {
    await deleteItem(id);
    await refresh();
  }

  function toggle(id) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      onChange?.(items, next);
      return next;
    });
  }

  return (
    <section className="card vault-card">
      <div className="result-header">
        <h2 className="card-title">
          <ShieldCheck size={20} aria-hidden="true" />
          {t("vault.title")}
        </h2>
        {state === "open" && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleLock}>
            <Lock size={16} aria-hidden="true" />
            {t("vault.lock")}
          </button>
        )}
      </div>
      <p className="muted">{t("vault.intro")}</p>

      {state === "loading" && <Spinner />}
      {state === "unsupported" && (
        <Alert variant="warning">
          {typeof window !== "undefined" && window.isSecureContext === false ? t("vault.insecure") : t("vault.unsupported")}
        </Alert>
      )}

      {state === "new" && (
        <form onSubmit={handleCreate} noValidate className="pin-pair-form">
          <div className="pin-pair">
            <div className="field">
              <label className="field-label" htmlFor="vault-pin">{t("vault.setPin")}</label>
              <PinInput id="vault-pin" value={pin} onChange={setPin} describedBy="vault-pin-hint" />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="vault-pin-2">{t("vault.repeatPin")}</label>
              <PinInput id="vault-pin-2" value={pin2} onChange={setPin2} />
            </div>
          </div>
          <p className="field-hint" id="vault-pin-hint">{t("vault.setPinHint")}</p>
          {error && <p className="field-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={busy}>{t("vault.create")}</button>
        </form>
      )}

      {state === "locked" && (
        <form onSubmit={handleUnlock} noValidate className="row vault-unlock">
          <div className="field">
            <label className="field-label" htmlFor="vault-unlock-pin">{t("vault.enterPin")}</label>
            <PinInput id="vault-unlock-pin" value={pin} onChange={setPin} invalid={Boolean(error)} />
            {error && <span className="field-error" role="alert">{error}</span>}
          </div>
          <button type="submit" className="btn btn-primary" disabled={busy || !pin}>
            <LockOpen size={18} aria-hidden="true" />
            {t("vault.unlock")}
          </button>
        </form>
      )}

      {state === "open" && (
        <div className="stack">
          <p className="field-hint">{t("vault.lockedNote")}</p>

          {!adding ? (
            <div className="row">
              <button type="button" className="btn btn-secondary" onClick={() => setAdding("image")}>
                <ImagePlus size={18} aria-hidden="true" />
                {t("vault.addImage")}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setAdding("note")}>
                <NotebookPen size={18} aria-hidden="true" />
                {t("vault.addNote")}
              </button>
            </div>
          ) : (
            <form className="vault-add" onSubmit={handleSave} noValidate>
              {adding === "image" && (
                <div className="field">
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="visually-hidden" id="vault-file" />
                  <label htmlFor="vault-file" className="btn btn-secondary">
                    <ImagePlus size={18} aria-hidden="true" />
                    {t("vault.addImage")}
                  </label>
                  {draft.image && <img src={draft.image} alt="" className="vault-preview" />}
                </div>
              )}
              <div className="field">
                <label className="field-label" htmlFor="vault-title">{t("vault.titleLabel")}</label>
                <input
                  id="vault-title"
                  className="input"
                  value={draft.title}
                  onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                  placeholder={t("vault.titlePlaceholder")}
                  maxLength={120}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="vault-note">{t("vault.noteLabel")}</label>
                <textarea
                  id="vault-note"
                  className="textarea textarea-sm"
                  value={draft.note}
                  onChange={(event) => setDraft((current) => ({ ...current, note: event.target.value }))}
                  maxLength={3000}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="vault-link">{t("vault.linkLabel")}</label>
                <input
                  id="vault-link"
                  className="input"
                  value={draft.link}
                  onChange={(event) => setDraft((current) => ({ ...current, link: event.target.value }))}
                  inputMode="url"
                />
              </div>
              {error && <Alert variant="warning">{error}</Alert>}
              <div className="row">
                <button type="submit" className="btn btn-primary" disabled={busy}>{t("vault.save")}</button>
                <button type="button" className="btn btn-ghost" onClick={() => { setAdding(null); setDraft({ title: "", note: "", link: "", image: null }); }}>
                  {t("analyzer.report.cancel")}
                </button>
              </div>
            </form>
          )}

          {items.length === 0 ? (
            <p className="muted">{t("vault.empty")}</p>
          ) : (
            <>
              <p className="field-hint">{t("vault.items", { count: items.length })}</p>
              <ul className="vault-list">
                {items.map((item) => (
                  <li key={item.id} className="vault-item">
                    {item.image ? <img src={item.image} alt="" className="vault-thumb" /> : <NotebookPen size={28} aria-hidden="true" className="muted" />}
                    <div className="vault-item-text">
                      <strong>{item.title || t("vault.addNote")}</strong>
                      <span className="muted block">{formatDate(item.created_at, language)}</span>
                      {item.note && <span className="record-description">{item.note}</span>}
                      {item.link && <span className="muted block vault-link">{item.link}</span>}
                    </div>
                    <div className="vault-item-actions">
                      <label className="checkbox">
                        <input type="checkbox" checked={selected.has(item.id)} onChange={() => toggle(item.id)} />
                        <span className="field-hint">{t("vault.include")}</span>
                      </label>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleDelete(item.id)} aria-label={`${t("vault.delete")}: ${item.title}`}>
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  );
}
