import { useEffect, useState } from "react";
import { Flag, Search, UserSearch } from "lucide-react";
import { Alert, Spinner } from "../../components/ui";
import { useLanguage } from "../../i18n/LanguageContext";
import { lookupAccount } from "./accountWatchApi";
import { normalizeAccount, PLATFORMS } from "./normalize";
import ReportAccountForm from "./ReportAccountForm";

function formatDate(isoDate, language) {
  try {
    return new Date(isoDate).toLocaleDateString(language === "en" ? "en-GB" : `${language}-ET`, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return new Date(isoDate).toDateString();
  }
}

export default function AccountLookup({ prefill, onDemoData }) {
  const { t, language } = useLanguage();
  const [platform, setPlatform] = useState(prefill?.platform || "TELEGRAM");
  const [input, setInput] = useState(prefill?.value || "");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState(null); // { platform, identifier, account }
  const [reporting, setReporting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  async function runSearch(searchPlatform, value) {
    const { identifier, error: errorKey } = normalizeAccount(searchPlatform, value);
    setSuccessMessage(null);
    setReporting(false);
    if (errorKey) {
      setError(t(errorKey));
      setSearch(null);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const { account, demo } = await lookupAccount(searchPlatform, identifier);
      onDemoData?.(demo);
      setSearch({ platform: searchPlatform, identifier, account });
    } catch {
      setError(t("common.error"));
      setSearch(null);
    } finally {
      setLoading(false);
    }
  }

  // When opened from the message checker with a number, search right away.
  useEffect(() => {
    if (prefill?.value) runSearch(prefill.platform, prefill.value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill]);

  function handleSubmit(event) {
    event.preventDefault();
    runSearch(platform, input);
  }

  function handleReported(reportCount) {
    setReporting(false);
    setSuccessMessage(t("analyzer.report.success"));
    // Show the new count without running a full search again.
    setSearch((current) =>
      current
        ? {
            ...current,
            account: {
              ...(current.account || { categories: {} }),
              report_count: reportCount,
              last_reported_at: new Date().toISOString(),
            },
          }
        : current
    );
  }

  const account = search?.account;
  const count = account?.report_count || 0;
  const topCategories = account
    ? Object.entries(account.categories || {})
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
    : [];

  return (
    <div className="stack">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <div className="lookup-grid">
          <div className="field">
            <label className="field-label" htmlFor="platform-select">
              {t("analyzer.account.platform")}
            </label>
            <select
              id="platform-select"
              className="select"
              value={platform}
              onChange={(event) => setPlatform(event.target.value)}
            >
              {PLATFORMS.map((option) => (
                <option key={option} value={option}>
                  {t(`analyzer.platforms.${option}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="account-input">
              {t("analyzer.account.identifier")}
            </label>
            <input
              id="account-input"
              className="input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              aria-describedby="account-hint"
              autoComplete="off"
            />
            <span id="account-hint" className="field-hint">
              {t("analyzer.account.identifierHint")}
            </span>
            {error && <span className="field-error">{error}</span>}
          </div>
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          <Search size={18} aria-hidden="true" />
          {t("analyzer.account.submit")}
        </button>
      </form>

      {loading && <Spinner />}

      {!loading && search && (
        <section className="card" aria-live="polite">
          <p className="muted search-for">
            {t("analyzer.account.searchingFor", {
              account: search.identifier,
              platform: t(`analyzer.platforms.${search.platform}`),
            })}
          </p>

          {successMessage && <Alert variant="success">{successMessage}</Alert>}

          {count > 0 ? (
            <div className="stack">
              <div className="report-count">
                <span className={`report-count-number ${count >= 5 ? "is-high" : ""}`}>{count}</span>
                <p>{count === 1 ? t("analyzer.account.resultOne") : t("analyzer.account.resultMany", { count })}</p>
              </div>
              {account.last_reported_at && (
                <p className="muted">
                  {t("analyzer.account.lastReported", { date: formatDate(account.last_reported_at, language) })}
                </p>
              )}
              {topCategories.length > 0 && (
                <div>
                  <h3>{t("analyzer.account.commonTypes")}</h3>
                  <div className="row chip-row">
                    {topCategories.map(([category, total]) => (
                      <span key={category} className="badge badge-medium">
                        {t(`analyzer.categories.${category}.title`)} · {total}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <p className="field-hint">{t("analyzer.account.neutralNote")}</p>
            </div>
          ) : (
            <div className="stack">
              <div className="row">
                <UserSearch size={22} aria-hidden="true" className="muted" />
                <strong>{t("analyzer.account.noReports")}</strong>
              </div>
              <p className="muted">{t("analyzer.account.noReportsNote")}</p>
            </div>
          )}

          {!reporting && (
            <button type="button" className="btn btn-secondary report-button" onClick={() => setReporting(true)}>
              <Flag size={16} aria-hidden="true" />
              {t("analyzer.account.reportButton")}
            </button>
          )}

          {reporting && (
            <ReportAccountForm
              platform={search.platform}
              identifier={search.identifier}
              onCancel={() => setReporting(false)}
              onReported={handleReported}
              onDemoData={onDemoData}
            />
          )}
        </section>
      )}
    </div>
  );
}
