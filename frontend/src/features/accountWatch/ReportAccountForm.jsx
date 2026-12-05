import { useState } from "react";
import { Send } from "lucide-react";
import { Alert } from "../../components/ui";
import { useT } from "../../i18n/LanguageContext";
import { analyzeMessage } from "./analyzer";
import { checkReportAllowed, REPORT_CATEGORIES, submitReport } from "./accountWatchApi";

const MIN_EVIDENCE_LENGTH = 10;

export default function ReportAccountForm({ platform, identifier, onCancel, onReported, onDemoData }) {
  const t = useT();
  const blockedKey = checkReportAllowed(platform, identifier);
  const [category, setCategory] = useState("SCAM");
  const [evidence, setEvidence] = useState("");
  const [shareMessage, setShareMessage] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [categoryTouched, setCategoryTouched] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  function handleEvidenceChange(value) {
    setEvidence(value);
    // Suggest a category from the pasted message (the user can still change it).
    const [suggested] = analyzeMessage(value).categories.filter((item) => REPORT_CATEGORIES.includes(item));
    if (suggested && !categoryTouched) setCategory(suggested);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = {};
    if (evidence.trim().length < MIN_EVIDENCE_LENGTH) newErrors.evidence = t("analyzer.report.evidenceShort");
    if (!confirmed) newErrors.confirm = t("analyzer.report.confirmRequired");
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const { report_count, demo } = await submitReport({
        platform,
        identifier,
        category,
        evidence_text: evidence.trim(),
        share_message: shareMessage,
      });
      onDemoData?.(demo);
      onReported(report_count);
    } catch (error) {
      setSubmitError(error.translationKey ? t(error.translationKey) : t("common.error"));
    } finally {
      setSubmitting(false);
    }
  }

  if (blockedKey) {
    return (
      <div className="report-form">
        <Alert variant="info">{t(blockedKey)}</Alert>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          {t("analyzer.report.cancel")}
        </button>
      </div>
    );
  }

  return (
    <form className="report-form" onSubmit={handleSubmit} noValidate>
      <h3>{t("analyzer.report.title")}</h3>
      <p className="muted">{t("analyzer.report.intro")}</p>

      <div className="field">
        <label className="field-label" htmlFor="report-evidence">
          {t("analyzer.report.evidence")}
        </label>
        <textarea
          id="report-evidence"
          className="textarea"
          value={evidence}
          onChange={(event) => handleEvidenceChange(event.target.value)}
          aria-describedby="report-evidence-hint"
          aria-invalid={Boolean(errors.evidence)}
          rows={4}
        />
        <span id="report-evidence-hint" className="field-hint">
          {t("analyzer.report.evidenceHint")}
        </span>
        {errors.evidence && <span className="field-error">{errors.evidence}</span>}
      </div>

      <div className="field">
        <label className="field-label" htmlFor="report-category">
          {t("analyzer.report.category")}
        </label>
        <select
          id="report-category"
          className="select"
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setCategoryTouched(true);
          }}
        >
          {REPORT_CATEGORIES.map((option) => (
            <option key={option} value={option}>
              {t(`analyzer.categories.${option}.title`)}
            </option>
          ))}
        </select>
      </div>

      <label className="checkbox field">
        <input type="checkbox" checked={shareMessage} onChange={(event) => setShareMessage(event.target.checked)} />
        <span>{t("analyzer.report.share")}</span>
      </label>

      <label className="checkbox field">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(event) => setConfirmed(event.target.checked)}
          aria-invalid={Boolean(errors.confirm)}
        />
        <span>{t("analyzer.report.confirm")}</span>
      </label>
      {errors.confirm && <p className="field-error">{errors.confirm}</p>}

      {submitError && <Alert variant="danger">{submitError}</Alert>}

      <div className="row">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          <Send size={16} aria-hidden="true" />
          {t("analyzer.report.submit")}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          {t("analyzer.report.cancel")}
        </button>
      </div>
    </form>
  );
}
