import { useEffect, useState } from "react";
import { Clock, EyeOff, MapPin } from "lucide-react";
import { Alert, Spinner } from "../../components/ui";
import { useT } from "../../i18n/LanguageContext";
import { AREAS, getAreaSummary, MIN_REPORTS_TO_SHOW, PERIOD_OPTIONS } from "./incidentsApi";

const TIPS = ["share", "transport", "meet", "trust"];

export default function AreaAlerts({ refreshKey, onDemoData }) {
  const t = useT();
  const [area, setArea] = useState("BOLE");
  const [days, setDays] = useState(30);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setSummary(null);
    setError(false);
    getAreaSummary(area, days)
      .then(({ summary: data, demo }) => {
        if (cancelled) return;
        onDemoData?.(demo);
        setSummary(data);
      })
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [area, days, refreshKey, onDemoData]);

  const categories = summary ? Object.entries(summary.categories).sort((a, b) => b[1] - a[1]) : [];
  const maxCount = categories[0]?.[1] || 1;
  const busiestSlot = summary?.threshold_met
    ? Object.entries(summary.time_of_day).sort((a, b) => b[1] - a[1])[0]?.[0]
    : null;
  const areaName = t(`incidents.areas.${area}`);

  return (
    <div className="stack">
      <div className="card">
        <div className="grid grid-2 tight">
          <div className="field">
            <label className="field-label" htmlFor="alerts-area">{t("incidents.alerts.area")}</label>
            <select id="alerts-area" className="select" value={area} onChange={(event) => setArea(event.target.value)}>
              {AREAS.map((option) => (
                <option key={option} value={option}>{t(`incidents.areas.${option}`)}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <span className="field-label" id="period-label">{t("incidents.alerts.period")}</span>
            <div className="option-chips" role="radiogroup" aria-labelledby="period-label">
              {PERIOD_OPTIONS.map((option) => (
                <label key={option} className={days === option ? "option-chip selected" : "option-chip"}>
                  <input type="radio" name="period" checked={days === option} onChange={() => setDays(option)} />
                  {t("incidents.alerts.lastDays", { n: option })}
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {error && <Alert variant="danger">{t("common.error")}</Alert>}
      {!summary && !error && <Spinner />}

      {summary && !summary.threshold_met && (
        <div className="card">
          <div className="hint-with-icon">
            <EyeOff size={20} aria-hidden="true" className="muted" />
            <div>
              <strong>{t("incidents.alerts.notEnoughTitle", { area: areaName })}</strong>
              <p className="muted">{t("incidents.alerts.notEnoughText", { min: MIN_REPORTS_TO_SHOW })}</p>
            </div>
          </div>
        </div>
      )}

      {summary?.threshold_met && (
        <section className="card" aria-live="polite">
          <div className="report-count">
            <span className={`report-count-number ${summary.total >= 10 ? "is-high" : ""}`}>{summary.total}</span>
            <p>{t("incidents.alerts.total", { count: summary.total, area: areaName, days })}</p>
          </div>

          <h3 className="section-gap">{t("incidents.alerts.byType")}</h3>
          <ul className="bar-list">
            {categories.map(([category, count]) => (
              <li key={category}>
                <span className="bar-label">{t(`incidents.categories.${category}`)}</span>
                <span className="bar-track" aria-hidden="true">
                  <span className="bar-fill" style={{ width: `${(count / maxCount) * 100}%` }} />
                </span>
                <span className="bar-value">{count}</span>
              </li>
            ))}
          </ul>

          {busiestSlot && (
            <p className="hint-with-icon section-gap">
              <Clock size={18} aria-hidden="true" />
              {t("incidents.alerts.busiest", { time: t(`incidents.alerts.slots.${busiestSlot}`) })}
            </p>
          )}
          <p className="field-hint hint-with-icon">
            <MapPin size={14} aria-hidden="true" />
            {t("incidents.alerts.privacyNote", { min: MIN_REPORTS_TO_SHOW })}
          </p>
        </section>
      )}

      <section className="card">
        <h3>{t("incidents.tips.title")}</h3>
        <ul className="advice-list">
          {TIPS.map((tip) => (
            <li key={tip}>{t(`incidents.tips.${tip}`)}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
