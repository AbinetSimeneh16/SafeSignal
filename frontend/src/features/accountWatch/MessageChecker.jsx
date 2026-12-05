import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Languages, ScanSearch, ShieldCheck, Smartphone } from "lucide-react";
import { Alert } from "../../components/ui";
import { useT } from "../../i18n/LanguageContext";
import { loadApprovedTerms } from "../ai/aiApi";
import DeeperAICheck from "../ai/DeeperAICheck";
import SuggestCodeWord from "../ai/SuggestCodeWord";
import { analyzeMessage } from "./analyzer";

// Category → the most helpful guide for it.
const GUIDE_FOR_CATEGORY = {
  BLACKMAIL: "blackmail",
  STALKING: "tracking",
  PHISHING: "passwords",
  HARASSMENT: "report-platforms",
  THREAT: "document",
};

const ADVICE_BY_LEVEL = {
  high: ["noReply", "save", "checkin", "police", "block"],
  medium: ["noReply", "save", "block"],
  low: ["trust"],
};

export default function MessageChecker({ onLookupSender }) {
  const t = useT();
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [checkedText, setCheckedText] = useState("");

  // Include code words approved by moderators.
  useEffect(() => {
    loadApprovedTerms();
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    if (!message.trim()) {
      setError(t("analyzer.message.empty"));
      setResult(null);
      return;
    }
    setError(null);
    setResult(analyzeMessage(message)); // runs in the browser; nothing is sent to a server
    setCheckedText(message);
  }

  function handleClear() {
    setMessage("");
    setResult(null);
    setError(null);
  }

  return (
    <div className="stack">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field-label" htmlFor="message-input">
            {t("analyzer.message.label")}
          </label>
          <textarea
            id="message-input"
            className="textarea"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={t("analyzer.message.placeholder")}
            aria-describedby="message-hint"
            rows={6}
          />
          <span id="message-hint" className="field-hint hint-with-icon">
            <Smartphone size={14} aria-hidden="true" />
            {t("analyzer.message.hint")}
          </span>
          {error && <span className="field-error">{error}</span>}
        </div>
        <div className="row">
          <button type="submit" className="btn btn-primary">
            <ScanSearch size={18} aria-hidden="true" />
            {t("analyzer.message.submit")}
          </button>
          {(message || result) && (
            <button type="button" className="btn btn-ghost" onClick={handleClear}>
              {t("analyzer.message.clear")}
            </button>
          )}
        </div>
      </form>

      {result && <AnalysisResult result={result} onLookupSender={onLookupSender} />}
      {result && <DeeperAICheck message={checkedText} />}
      <SuggestCodeWord />
    </div>
  );
}

function AnalysisResult({ result, onLookupSender }) {
  const t = useT();
  const { level, score, categories, matches, phoneNumbers, scripts } = result;
  const guide = categories.map((category) => GUIDE_FOR_CATEGORY[category]).find(Boolean);

  return (
    <section className={`card result-card result-${level}`} aria-live="polite">
      <div className="result-header">
        <h2>{t("analyzer.result.title")}</h2>
        <span className={`badge badge-${level} badge-lg`}>{t(`analyzer.result.level.${level}`)}</span>
      </div>

      <div className="meter" aria-hidden="true">
        <span className={`meter-fill meter-${level}`} style={{ width: `${Math.max(score, 4)}%` }} />
      </div>
      <p className="muted">{t("analyzer.result.score", { score })}</p>
      {scripts?.length > 0 && (
        <p className="row chip-row scripts-row">
          <Languages size={16} aria-hidden="true" className="muted" />
          {scripts.map((script) => (
            <span key={script} className="badge badge-info">{t(`ai.scripts.${script}`)}</span>
          ))}
        </p>
      )}

      {categories.length > 0 ? (
        <>
          <h3>{t("analyzer.result.found")}</h3>
          <ul className="finding-list">
            {categories.map((category) => (
              <li key={category}>
                <strong>{t(`analyzer.categories.${category}.title`)}</strong>
                <span className="muted">{t(`analyzer.categories.${category}.text`)}</span>
              </li>
            ))}
          </ul>
          {matches.length > 0 && (
            <>
              <h3>{t("analyzer.result.matched")}</h3>
              <div className="row chip-row">
                {matches.map((match) => (
                  <span key={match} className="chip">
                    {match}
                  </span>
                ))}
              </div>
            </>
          )}
        </>
      ) : (
        <Alert variant="info">{t("analyzer.result.none")}</Alert>
      )}

      <h3>{t("analyzer.advice.title")}</h3>
      <ul className="advice-list">
        {ADVICE_BY_LEVEL[level].map((key) => (
          <li key={key}>
            {key === "checkin" ? <Link to="/emergency">{t("analyzer.advice.checkin")}</Link> : t(`analyzer.advice.${key}`)}
          </li>
        ))}
      </ul>

      {guide && (
        <Link to={`/guides/${guide}`} className="text-link guide-link">
          {t(`guides.items.${guide}.title`)}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}

      <div className="row result-actions">
        {phoneNumbers.length > 0 ? (
          phoneNumbers.map((phone) => (
            <button key={phone} type="button" className="btn btn-secondary" onClick={() => onLookupSender("PHONE", phone)}>
              {t("analyzer.result.lookupNumber", { phone })}
            </button>
          ))
        ) : (
          <button type="button" className="btn btn-secondary" onClick={() => onLookupSender()}>
            {t("analyzer.result.lookupSender")}
          </button>
        )}
      </div>

      <p className="field-hint hint-with-icon">
        <ShieldCheck size={14} aria-hidden="true" />
        {t("analyzer.result.privacy")} {t("analyzer.result.disclaimer")}
      </p>
    </section>
  );
}
