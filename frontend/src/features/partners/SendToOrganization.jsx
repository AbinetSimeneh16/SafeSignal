import { useCallback, useEffect, useState } from "react";
import { Building2, Lock, Send } from "lucide-react";
import { Alert } from "../../components/ui";
import { useLanguage } from "../../i18n/LanguageContext";
import { encryptForOrganization, isE2ESupported } from "../../services/e2e";
import { listOrganizations, myReferrals, sendReferral, withdrawReferral } from "./partnersApi";

const CONTACT_METHODS = ["NONE", "PHONE", "SMS", "TELEGRAM", "EMAIL"];

/**
 * Consent-based referral: send the evidence report to a support organization.
 * buildReport() → { html, fingerprint } from the evidence report screen.
 */
export default function SendToOrganization({ buildReport, disabled }) {
  const { t, language } = useLanguage();
  const base = "evidenceExtra.send";
  const [open, setOpen] = useState(false);
  const [organizations, setOrganizations] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [form, setForm] = useState({ organization_id: "", message: "", contact_method: "NONE", contact_detail: "", safe_times: "" });
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadReferrals = useCallback(() => {
    myReferrals()
      .then(({ referrals: list }) => setReferrals(list))
      .catch(() => setReferrals([]));
  }, []);

  useEffect(() => {
    loadReferrals();
  }, [loadReferrals]);

  useEffect(() => {
    if (!open) return;
    listOrganizations(true)
      .then(({ organizations: list }) => {
        setOrganizations(list);
        setForm((current) => ({ ...current, organization_id: current.organization_id || list[0]?.id || "" }));
      })
      .catch(() => setOrganizations([]));
  }, [open]);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const chosen = organizations.find((org) => org.id === form.organization_id);
  const encrypted = Boolean(chosen?.public_key) && isE2ESupported();

  async function handleSubmit(event) {
    event.preventDefault();
    if (!consent) return setError(t(`${base}.consentRequired`));
    if (form.contact_method !== "NONE" && !form.contact_detail.trim()) return setError(t(`${base}.contactDetail`));
    setBusy(true);
    setError(null);
    try {
      const { html, fingerprint } = await buildReport();
      if (encrypted) {
        // Locked in this browser with the organization's key: the server only stores the locked package.
        const { organization_id: organizationId, ...secret } = form;
        const encryptedPayload = await encryptForOrganization(chosen.public_key, { ...secret, evidence_html: html });
        await sendReferral({ organization_id: organizationId, encrypted_payload: encryptedPayload, evidence_fingerprint: fingerprint, consent: true });
      } else {
        await sendReferral({ ...form, evidence_html: html, evidence_fingerprint: fingerprint, consent: true });
      }
      setSent(true);
      setOpen(false);
      setConsent(false);
      setForm((current) => ({ ...current, message: "" }));
      loadReferrals();
    } catch {
      setError(t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  async function handleWithdraw(id) {
    await withdrawReferral(id);
    loadReferrals();
  }

  return (
    <section className="card">
      <h2 className="card-title">
        <Building2 size={20} aria-hidden="true" />
        {t(`${base}.title`)}
      </h2>
      <p className="muted">{t(`${base}.intro`)}</p>
      {sent && <Alert variant="success">{t(`${base}.sent`)}</Alert>}

      {!open ? (
        <button type="button" className="btn btn-secondary" onClick={() => { setOpen(true); setSent(false); }} disabled={disabled}>
          <Send size={18} aria-hidden="true" />
          {t(`${base}.open`)}
        </button>
      ) : organizations.length === 0 ? (
        <Alert variant="info">{t(`${base}.noOrganizations`)}</Alert>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="field-label" htmlFor="ref-org">{t(`${base}.organization`)}</label>
            <select id="ref-org" className="select" value={form.organization_id} onChange={update("organization_id")}>
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}{org.is_demo ? ` (${t(`${base}.demo`)})` : ""}
                </option>
              ))}
            </select>
          </div>
          {encrypted ? (
            <Alert variant="success" title={t("e2e.onTitle")}>{t("e2e.onText", { org: chosen.name })}</Alert>
          ) : (
            <Alert variant="info">{t("e2e.offText")}</Alert>
          )}
          <div className="field">
            <label className="field-label" htmlFor="ref-message">{t(`${base}.message`)}</label>
            <textarea id="ref-message" className="textarea textarea-sm" value={form.message} onChange={update("message")} placeholder={t(`${base}.messagePlaceholder`)} maxLength={2000} />
          </div>
          <div className="grid grid-2 tight">
            <div className="field">
              <label className="field-label" htmlFor="ref-contact">{t(`${base}.contact`)}</label>
              <select id="ref-contact" className="select" value={form.contact_method} onChange={update("contact_method")}>
                {CONTACT_METHODS.map((method) => (
                  <option key={method} value={method}>{t(`${base}.contactMethods.${method}`)}</option>
                ))}
              </select>
            </div>
            {form.contact_method !== "NONE" && (
              <div className="field">
                <label className="field-label" htmlFor="ref-detail">{t(`${base}.contactDetail`)}</label>
                <input id="ref-detail" className="input" value={form.contact_detail} onChange={update("contact_detail")} autoComplete="off" />
              </div>
            )}
          </div>
          {form.contact_method !== "NONE" && (
            <div className="field">
              <label className="field-label" htmlFor="ref-times">{t(`${base}.safeTimes`)}</label>
              <input id="ref-times" className="input" value={form.safe_times} onChange={update("safe_times")} maxLength={150} />
            </div>
          )}
          <label className="checkbox field">
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
            <span>{t(`${base}.consent`)}</span>
          </label>
          {error && <Alert variant="danger">{error}</Alert>}
          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={busy}>
              <Send size={18} aria-hidden="true" />
              {t(`${base}.submit`)}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>{t("analyzer.report.cancel")}</button>
          </div>
        </form>
      )}

      {referrals.length > 0 && (
        <>
          <h3 className="section-gap">{t(`${base}.mine`)}</h3>
          <ul className="record-list">
            {referrals.map((referral) => (
              <li key={referral.id} className="record-item">
                <div>
                  <strong>{referral.organization?.name}</strong>
                  <span className="muted block">
                    {new Date(referral.created_at).toLocaleDateString(language === "en" ? "en-GB" : `${language}-ET`)}
                  </span>
                  {referral.is_encrypted && (
                    <span className="badge badge-low e2e-badge">
                      <Lock size={12} aria-hidden="true" />
                      {t("e2e.badge")}
                    </span>
                  )}
                  <span className={`badge ${referral.status === "IN_PROGRESS" ? "badge-info" : referral.status === "CLOSED" ? "badge-low" : "badge-medium"}`}>
                    {t(`${base}.status.${referral.status}`)}
                  </span>
                  {referral.organization_reply && (
                    <p className="referral-reply">
                      <strong>{t(`${base}.reply`)}</strong> {referral.organization_reply}
                    </p>
                  )}
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleWithdraw(referral.id)}>
                  {t(`${base}.withdraw`)}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
