import { useState } from "react";
import { BookPlus } from "lucide-react";
import { Alert } from "../../components/ui";
import { useT } from "../../i18n/LanguageContext";
import { suggestCodeWord } from "./aiApi";

const CATEGORIES = ["HARASSMENT", "THREAT", "BLACKMAIL", "STALKING", "SCAM", "PHISHING"];
const LANGUAGES = ["am", "am-Latn", "om", "ti", "ti-Latn", "en", "mixed", "other"];

/** "Report a new code word": community-powered dictionary, reviewed by moderators. */
export default function SuggestCodeWord() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ term: "", category: "HARASSMENT", language: "am-Latn", meaning: "" });
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.term.trim().length < 2) {
      setError(t("ai.codeWord.errorTerm"));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await suggestCodeWord({ ...form, term: form.term.trim(), meaning: form.meaning.trim() });
      setSent(true);
      setForm({ term: "", category: form.category, language: form.language, meaning: "" });
    } catch {
      setError(t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <h2 className="card-title">
        <BookPlus size={20} aria-hidden="true" />
        {t("ai.codeWord.title")}
      </h2>
      <p className="muted">{t("ai.codeWord.intro")}</p>

      {sent && <Alert variant="success">{t("ai.codeWord.thanks")}</Alert>}

      {!open ? (
        <button type="button" className="btn btn-secondary" onClick={() => { setOpen(true); setSent(false); }}>
          {t("ai.codeWord.open")}
        </button>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-2 tight">
            <div className="field">
              <label className="field-label" htmlFor="code-term">{t("ai.codeWord.term")}</label>
              <input id="code-term" className="input" value={form.term} onChange={update("term")} maxLength={80} autoComplete="off" />
              <span className="field-hint">{t("ai.codeWord.termHint")}</span>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="code-category">{t("ai.codeWord.category")}</label>
              <select id="code-category" className="select" value={form.category} onChange={update("category")}>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>{t(`analyzer.categories.${category}.title`)}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="code-language">{t("ai.codeWord.language")}</label>
              <select id="code-language" className="select" value={form.language} onChange={update("language")}>
                {LANGUAGES.map((code) => (
                  <option key={code} value={code}>{t(`ai.codeWord.languages.${code}`)}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="code-meaning">{t("ai.codeWord.meaning")}</label>
              <input id="code-meaning" className="input" value={form.meaning} onChange={update("meaning")} maxLength={300} />
            </div>
          </div>
          {error && <Alert variant="danger">{error}</Alert>}
          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={busy}>{t("ai.codeWord.submit")}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>{t("analyzer.report.cancel")}</button>
          </div>
        </form>
      )}
    </section>
  );
}
