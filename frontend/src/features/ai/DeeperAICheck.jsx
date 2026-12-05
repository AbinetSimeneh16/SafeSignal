import { useEffect, useState } from "react";
import { Lock, Sparkles } from "lucide-react";
import { Alert, Spinner } from "../../components/ui";
import { useLanguage } from "../../i18n/LanguageContext";
import { deeperCheck, getAIStatus } from "./aiApi";

const PROVIDER_NAMES = { anthropic: "Claude (Anthropic)", openai: "ChatGPT (OpenAI)" };

/**
 * Opt-in "Deeper AI check": the message is sent through the SafeSignal server to
 * Claude or ChatGPT only after the user agrees. Hidden when AI isn't set up.
 */
export default function DeeperAICheck({ message }) {
  const { t, language } = useLanguage();
  const [status, setStatus] = useState(null);
  const [step, setStep] = useState("idle"); // idle | consent | loading | done | error
  const [result, setResult] = useState(null);

  useEffect(() => {
    getAIStatus().then(setStatus);
  }, []);

  // A new message means a new decision.
  useEffect(() => {
    setStep("idle");
    setResult(null);
  }, [message]);

  if (!status?.ai_available) return null;
  const providerName = PROVIDER_NAMES[status.provider] || "AI";

  async function run() {
    setStep("loading");
    try {
      setResult(await deeperCheck(message, language));
      setStep("done");
    } catch {
      setStep("error");
    }
  }

  return (
    <section className="card ai-card" aria-live="polite">
      <h2 className="card-title">
        <Sparkles size={20} aria-hidden="true" />
        {t("ai.deeper.title")}
      </h2>

      {step === "idle" && (
        <>
          <p className="muted">{t("ai.deeper.intro")}</p>
          <button type="button" className="btn btn-secondary" onClick={() => setStep("consent")}>
            <Sparkles size={18} aria-hidden="true" />
            {t("ai.deeper.button")}
          </button>
        </>
      )}

      {step === "consent" && (
        <div className="consent-box">
          <p className="hint-with-icon">
            <Lock size={18} aria-hidden="true" />
            <span>{t("ai.deeper.consent", { provider: providerName })}</span>
          </p>
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={run}>
              {t("ai.deeper.agree")}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setStep("idle")}>
              {t("analyzer.report.cancel")}
            </button>
          </div>
        </div>
      )}

      {step === "loading" && <Spinner label={t("ai.deeper.loading")} />}

      {step === "error" && (
        <>
          <Alert variant="warning">{t("ai.deeper.error")}</Alert>
          <button type="button" className="btn btn-ghost" onClick={run}>
            {t("common.retry")}
          </button>
        </>
      )}

      {step === "done" && result && (
        <div className="stack">
          <div className="result-header">
            <span className="muted">{t("ai.deeper.by", { provider: providerName })}</span>
            <span className={`badge badge-${result.risk_level} badge-lg`}>{t(`analyzer.result.level.${result.risk_level}`)}</span>
          </div>
          {result.explanation && <p className="ai-explanation">{result.explanation}</p>}
          {result.categories?.length > 0 && (
            <div className="row chip-row">
              {result.categories.map((category) => (
                <span key={category} className="badge badge-medium">
                  {t(`analyzer.categories.${category}.title`)}
                </span>
              ))}
            </div>
          )}
          {result.advice?.length > 0 && (
            <>
              <h3>{t("analyzer.advice.title")}</h3>
              <ul className="advice-list">
                {result.advice.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          )}
          {result.coded_terms?.length > 0 && (
            <p className="field-hint">
              {t("ai.deeper.coded")} {result.coded_terms.join(" · ")}
            </p>
          )}
          {result.languages?.length > 0 && (
            <p className="field-hint">
              {t("ai.deeper.languages")} {result.languages.join(", ")}
            </p>
          )}
          <p className="field-hint">{t("ai.deeper.disclaimer")}</p>
        </div>
      )}
    </section>
  );
}
