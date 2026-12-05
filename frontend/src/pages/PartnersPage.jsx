import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, BookOpenCheck, Building2, Code2, Inbox, KeyRound, Lock, Send } from "lucide-react";
import { Alert, EmptyState, PageHeader, Spinner } from "../components/ui";
import { partnerInbox, partnerMe, partnerReferral, partnerStats, updatePartnerReferral, uploadOrganizationKey } from "../features/partners/partnersApi";
import { createOrganizationKey, decryptForOrganization, downloadText, hasPrivateKey, importKeyBackup, isE2ESupported } from "../services/e2e";
import { useLanguage } from "../i18n/LanguageContext";

const FEATURES = [
  { key: "trends", icon: BarChart3 },
  { key: "referrals", icon: Send },
  { key: "toolkit", icon: BookOpenCheck },
  { key: "api", icon: Code2 },
];

function PublicInfo() {
  const { t } = useLanguage();
  return (
    <div className="stack-lg">
      <p className="lead">{t("partners.publicIntro")}</p>
      <div className="grid grid-2">
        {FEATURES.map(({ key, icon: Icon }) => (
          <article key={key} className="card">
            <span className="pillar-icon" aria-hidden="true"><Icon size={22} /></span>
            <h3>{t(`partners.features.${key}.title`)}</h3>
            <p className="muted">{t(`partners.features.${key}.text`)}</p>
          </article>
        ))}
      </div>
      <div className="card stack">
        <p>{t("partners.join")}</p>
        <div className="row">
          <Link to="/auth" className="btn btn-primary">{t("partners.signIn")}</Link>
          <Link to="/guides/responder-toolkit" className="btn btn-secondary">{t("partners.openToolkit")}</Link>
        </div>
      </div>
    </div>
  );
}

function Bars({ data, labelFor }) {
  const entries = Object.entries(data || {}).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return <p className="muted">—</p>;
  const max = entries[0][1] || 1;
  return (
    <ul className="bar-list">
      {entries.map(([key, count]) => (
        <li key={key}>
          <span className="bar-label">{labelFor(key)}</span>
          <span className="bar-track" aria-hidden="true">
            <span className="bar-fill" style={{ width: `${(count / max) * 100}%` }} />
          </span>
          <span className="bar-value">{count}</span>
        </li>
      ))}
    </ul>
  );
}

function Dashboard() {
  const { t } = useLanguage();
  const [days, setDays] = useState(90);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setStats(null);
    partnerStats(days)
      .then(setStats)
      .catch(() => setError(true));
  }, [days]);

  if (error) return <Alert variant="danger">{t("common.error")}</Alert>;
  if (!stats) return <Spinner />;

  const show = (value) => (value === null || value === undefined ? t("partners.fewer", { min: stats.min_count }) : value);
  const tiles = [
    ["incidents", stats.incidents.total],
    ["accountReports", stats.account_reports.total],
    ["alerts", stats.safety_alerts_sent],
    ["posts", stats.community.posts],
    ["held", stats.community.held_or_hidden],
    ["codedApproved", stats.coded_terms.approved],
    ["codedPending", stats.coded_terms.waiting_for_review],
  ];
  const trend = stats.incidents.weekly_trend || [];
  const maxTrend = Math.max(1, ...trend);

  return (
    <div className="stack">
      <div className="option-chips" role="radiogroup" aria-label={t("partners.period")}>
        {[30, 90, 365].map((option) => (
          <label key={option} className={days === option ? "option-chip selected" : "option-chip"}>
            <input type="radio" name="partner-days" checked={days === option} onChange={() => setDays(option)} />
            {t("partners.days", { n: option })}
          </label>
        ))}
      </div>
      <div className="stat-grid">
        {tiles.map(([key, value]) => (
          <div key={key} className="card stat-tile">
            <span className="stat-value">{show(value)}</span>
            <span className="muted">{t(`partners.stats.${key}`)}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-2 align-start">
        <section className="card">
          <h3>{t("partners.stats.byCategory")}</h3>
          <Bars data={stats.incidents.by_category} labelFor={(key) => t(`incidents.categories.${key}`)} />
        </section>
        <section className="card">
          <h3>{t("partners.stats.byArea")}</h3>
          <Bars data={stats.incidents.by_area} labelFor={(key) => t(`incidents.areas.${key}`)} />
        </section>
        <section className="card">
          <h3>{t("partners.stats.reportCategories")}</h3>
          <Bars data={stats.account_reports.by_category} labelFor={(key) => t(`analyzer.categories.${key}.title`)} />
        </section>
        <section className="card">
          <h3>{t("partners.stats.platforms")}</h3>
          <Bars data={stats.account_reports.by_platform} labelFor={(key) => t(`analyzer.platforms.${key}`)} />
        </section>
      </div>
      {trend.length > 0 && (
        <section className="card">
          <h3>{t("partners.stats.trend")}</h3>
          <div className="trend-chart" role="img" aria-label={t("partners.stats.trend")}>
            {trend.map((value, index) => (
              <span key={index} className="trend-bar" style={{ height: `${(value / maxTrend) * 100}%` }} title={String(value)} />
            ))}
          </div>
        </section>
      )}
      <p className="field-hint">{t("partners.hiddenNote", { min: stats.min_count })}</p>
    </div>
  );
}

function ReferralInbox() {
  const { t, language } = useLanguage();
  const [items, setItems] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [draft, setDraft] = useState({ status: "NEW", organization_reply: "" });
  const [saved, setSaved] = useState(false);

  const load = () => partnerInbox().then(setItems).catch(() => setItems([]));
  useEffect(() => {
    load();
  }, []);

  async function openReferral(id) {
    if (openId === id) {
      setOpenId(null);
      setDetail(null);
      return;
    }
    setOpenId(id);
    setSaved(false);
    const data = await partnerReferral(id);
    if (data.is_encrypted) {
      // Opened here with this organization's private key; the server never had a readable copy.
      try {
        const opened = await decryptForOrganization(data.organization_id, data.encrypted_payload);
        setDetail({ ...data, ...opened, decrypted: true });
      } catch {
        setDetail({ ...data, locked: true });
      }
    } else {
      setDetail(data);
    }
    setDraft({ status: data.status, organization_reply: data.organization_reply || "" });
  }

  async function save() {
    await updatePartnerReferral(openId, draft);
    setSaved(true);
    load();
  }

  if (!items) return <Spinner />;
  if (items.length === 0) {
    return (
      <div className="card">
        <EmptyState icon={Inbox} title={t("partners.referral.empty")} />
      </div>
    );
  }

  return (
    <ul className="stack inbox-list">
      {items.map((item) => (
        <li key={item.id} className="card">
          <div className="result-header">
            <div>
              <strong>{item.organization_name}</strong>
              <span className="muted block">
                {t("partners.referral.received")}: {new Date(item.created_at).toLocaleString(language === "en" ? "en-GB" : `${language}-ET`)}
              </span>
            </div>
            <span className="badge badge-info">{t(`evidenceExtra.send.status.${item.status}`)}</span>
          </div>
          {item.is_encrypted && (
            <span className="badge badge-low e2e-badge">
              <Lock size={12} aria-hidden="true" />
              {t("e2e.badge")}
            </span>
          )}
          {item.message && <p>{item.message}</p>}
          {!item.is_encrypted && <p className="muted">
            {t("partners.referral.contact")}: {t(`evidenceExtra.send.contactMethods.${item.contact_method}`)}
            {item.contact_detail ? ` · ${item.contact_detail}` : ""}
            {item.safe_times ? ` · ${t("partners.referral.safeTimes")}: ${item.safe_times}` : ""}
          </p>}
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => openReferral(item.id)}>
            {openId === item.id ? t("partners.referral.close") : t("partners.referral.open")}
          </button>
          {openId === item.id && detail && (
            <div className="stack inbox-detail">
              {detail.locked && <Alert variant="warning">{t("e2e.noKey")}</Alert>}
              {detail.decrypted && (
                <>
                  <Alert variant="success">{t("e2e.opened")}</Alert>
                  {detail.message && <p>{detail.message}</p>}
                  <p className="muted">
                    {t("partners.referral.contact")}: {t(`evidenceExtra.send.contactMethods.${detail.contact_method || "NONE"}`)}
                    {detail.contact_detail ? ` · ${detail.contact_detail}` : ""}
                    {detail.safe_times ? ` · ${t("partners.referral.safeTimes")}: ${detail.safe_times}` : ""}
                  </p>
                </>
              )}
              {detail.evidence_html && (
                <iframe title={t("partners.referral.open")} className="report-frame" sandbox="" srcDoc={detail.evidence_html} />
              )}
              <p className="field-hint">
                {t("partners.referral.fingerprint")}: <code>{detail.evidence_fingerprint || "—"}</code>
              </p>
              <div className="grid grid-2 tight">
                <div className="field">
                  <label className="field-label" htmlFor="ref-status">{t("partners.referral.status")}</label>
                  <select id="ref-status" className="select" value={draft.status} onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))}>
                    {["NEW", "IN_PROGRESS", "CLOSED"].map((status) => (
                      <option key={status} value={status}>{t(`evidenceExtra.send.status.${status}`)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="ref-reply">{t("partners.referral.reply")}</label>
                <textarea id="ref-reply" className="textarea textarea-sm" value={draft.organization_reply} onChange={(event) => setDraft((current) => ({ ...current, organization_reply: event.target.value }))} />
              </div>
              {saved && <Alert variant="success">{t("partners.referral.saved")}</Alert>}
              <button type="button" className="btn btn-primary" onClick={save}>{t("partners.referral.save")}</button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Set up or restore the organization's end-to-end encryption key on this computer. */
function SecureInboxSetup({ organizations, onChange }) {
  const { t } = useLanguage();
  const [state, setState] = useState({}); // org id → "ready" | "missing" | "none"
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!isE2ESupported()) return;
    Promise.all(
      organizations.map(async (org) => [org.id, !org.public_key ? "none" : (await hasPrivateKey(org.id)) ? "ready" : "missing"])
    ).then((entries) => setState(Object.fromEntries(entries)));
  }, [organizations]);

  async function setUp(org) {
    const { publicKey, backup } = await createOrganizationKey(org.id);
    await uploadOrganizationKey(org.id, publicKey);
    downloadText(`safesignal-key-${org.name.replace(/[^A-Za-z0-9]+/g, "-")}.json`, backup);
    setMessage(t("e2e.setupDone"));
    setState((current) => ({ ...current, [org.id]: "ready" }));
    onChange();
  }

  async function restore(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const id = await importKeyBackup(await file.text());
      setState((current) => ({ ...current, [id]: "ready" }));
      setMessage(t("e2e.restored"));
    } catch {
      setMessage(t("e2e.badBackup"));
    }
  }

  if (!isE2ESupported()) return <Alert variant="warning">{t("vault.insecure")}</Alert>;
  return (
    <section className="card stack">
      <h2 className="card-title">
        <KeyRound size={20} aria-hidden="true" />
        {t("e2e.setupTitle")}
      </h2>
      <p className="muted">{t("e2e.setupIntro")}</p>
      {organizations.map((org) => (
        <div key={org.id} className="row">
          <strong>{org.name}</strong>
          {state[org.id] === "ready" && <span className="badge badge-low">{t("e2e.ready")}</span>}
          {state[org.id] === "none" && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setUp(org)}>{t("e2e.setupButton")}</button>
          )}
          {state[org.id] === "missing" && (
            <label className="btn btn-secondary btn-sm">
              {t("e2e.restoreButton")}
              <input type="file" accept="application/json,.json" className="visually-hidden" onChange={restore} />
            </label>
          )}
        </div>
      ))}
      {message && <Alert variant="info">{message}</Alert>}
    </section>
  );
}

export default function PartnersPage() {
  const { t } = useLanguage();
  const [membership, setMembership] = useState(null);
  const [tab, setTab] = useState("dashboard");

  useEffect(() => {
    partnerMe().then((data) => setMembership(data.organizations || []));
  }, []);

  return (
    <section>
      <PageHeader icon={Building2} title={t("partners.title")} subtitle={t("partners.subtitle")} />
      {membership === null && <Spinner />}
      {membership?.length === 0 && <PublicInfo />}
      {membership?.length > 0 && (
        <>
          <p className="muted">{membership.map((org) => org.name).join(", ")}</p>
          <SecureInboxSetup organizations={membership} onChange={() => partnerMe().then((data) => setMembership(data.organizations || []))} />
          <div className="tabs" role="tablist">
            {[
              ["dashboard", BarChart3],
              ["inbox", Inbox],
            ].map(([id, Icon]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "tab active" : "tab"} onClick={() => setTab(id)}>
                <Icon size={18} aria-hidden="true" />
                {t(`partners.${id}`)}
              </button>
            ))}
          </div>
          {tab === "dashboard" ? <Dashboard /> : <ReferralInbox />}
        </>
      )}
    </section>
  );
}
