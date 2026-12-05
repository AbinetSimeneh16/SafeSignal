import { Link } from "react-router-dom";
import { BarChart3, ExternalLink } from "lucide-react";
import { PageHeader } from "../components/ui";
import { useLanguage } from "../i18n/LanguageContext";

/**
 * "Why SafeSignal": the problem in Ethiopia (with sources), how each feature answers it,
 * and how impact is measured. Figures come from public reports; links let anyone check them.
 */
const STATS = [
  { id: "violence", url: "https://africa.unwomen.org/en/digital-library/publications/2020/08/policy-brief-2019-further" },
  { id: "spousal", url: "https://africa.unwomen.org/en/digital-library/publications/2020/08/analysis-of-findings-on-violence-against-women-from-the-2016" },
  { id: "help", url: "https://link.springer.com/article/10.1186/s12905-021-01574-0" },
  { id: "formal", url: "https://link.springer.com/article/10.1186/s12939-020-01355-5" },
  { id: "online", url: "https://datareportal.com/reports/digital-2026-ethiopia" },
  { id: "women", url: "https://datareportal.com/reports/digital-2023-ethiopia" },
  { id: "silenced", url: "https://www.info-res.org/post/silenced-shamed-threatened-new-research-reveals-how-online-abuse-has-become-normalised-for-ethiop" },
];

const ANSWERS = [
  { id: "silence", to: "/guides" },
  { id: "help", to: "/incidents?tab=evidence" },
  { id: "language", to: "/analyzer" },
  { id: "phones", to: "/ussd" },
  { id: "danger", to: "/auth" },
  { id: "institutions", to: "/partners" },
];

export default function ImpactPage() {
  const { t, tr } = useLanguage();
  return (
    <section className="stack">
      <PageHeader icon={BarChart3} title={t("impact.title")} subtitle={t("impact.subtitle")} />

      <h2 className="section-title">{t("impact.problemTitle")}</h2>
      <div className="grid grid-3 impact-stats">
        {STATS.map(({ id, url }) => (
          <article key={id} className="card impact-stat">
            <p className="impact-value">{t(`impact.stats.${id}.value`)}</p>
            <p>{t(`impact.stats.${id}.text`)}</p>
            <a href={url} target="_blank" rel="noreferrer noopener" className="muted impact-source">
              {t(`impact.stats.${id}.source`)}
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </article>
        ))}
      </div>

      <h2 className="section-title">{t("impact.answerTitle")}</h2>
      <div className="grid grid-2">
        {ANSWERS.map(({ id, to }) => (
          <article key={id} className="card">
            <p className="impact-problem">{t(`impact.answers.${id}.problem`)}</p>
            <p>{t(`impact.answers.${id}.answer`)}</p>
            <Link to={to} className="btn btn-ghost btn-sm">{t(`impact.answers.${id}.link`)}</Link>
          </article>
        ))}
      </div>

      <section className="card stack">
        <h2>{t("impact.measureTitle")}</h2>
        <ul className="check-list">
          {tr("impact.measures").map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <p className="muted">{t("impact.note")}</p>
    </section>
  );
}
