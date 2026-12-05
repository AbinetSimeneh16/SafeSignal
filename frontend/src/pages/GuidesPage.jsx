import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, FileSignature, Lock } from "lucide-react";
import { Alert, PageHeader } from "../components/ui";
import GuideContent from "../features/guides/GuideContent";
import { ALL_GUIDES, CHECKLIST_GUIDES, GUIDE_GROUPS, GUIDE_ICONS } from "../features/guides/guideList";
import HelpDirectory from "../features/guides/HelpDirectory";
import { SchoolLetterTool, TakedownLetterTool } from "../features/guides/LetterTools";
import { useT } from "../i18n/LanguageContext";
import NotFoundPage from "./NotFoundPage";

function GuideHub() {
  const t = useT();
  return (
    <section>
      <PageHeader icon={BookOpen} title={t("guides.pageTitle")} subtitle={t("guides.pageSubtitle")} />
      <div className="stack-lg">
        {GUIDE_GROUPS.map((group) => (
          <section key={group.key} aria-labelledby={`group-${group.key}`}>
            <h2 id={`group-${group.key}`} className="section-title">{t(`guides.groups.${group.key}`)}</h2>
            <div className="grid grid-3">
              {group.guides.map((slug) => {
                const Icon = GUIDE_ICONS[slug];
                return (
                  <Link key={slug} to={`/guides/${slug}`} className={`card guide-card ${group.key === "urgent" ? "guide-card-urgent" : ""}`}>
                    <span className="pillar-icon" aria-hidden="true"><Icon size={22} /></span>
                    <h3>{t(`guides.items.${slug}.title`)}</h3>
                    <p className="muted">{t(`guides.items.${slug}.summary`)}</p>
                    <span className="text-link">
                      {t("guides.open")} <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

function BlackmailExtras() {
  const t = useT();
  const base = "guides.items.blackmail";
  return (
    <div className="card stack">
      <div className="row">
        <a className="btn btn-primary" href="https://stopncii.org" target="_blank" rel="noreferrer noopener">
          <ExternalLink size={18} aria-hidden="true" />
          {t(`${base}.stopncii`)}
        </a>
        <a className="btn btn-secondary" href="https://takeitdown.ncmec.org" target="_blank" rel="noreferrer noopener">
          <ExternalLink size={18} aria-hidden="true" />
          {t(`${base}.takeitdown`)}
        </a>
      </div>
      <div className="row">
        <Link className="btn btn-secondary" to="/guides/takedown-letter">
          <FileSignature size={18} aria-hidden="true" />
          {t("guides.items.takedown-letter.title")}
        </Link>
        <Link className="btn btn-ghost" to="/incidents?tab=evidence">
          <Lock size={18} aria-hidden="true" />
          {t("vault.title")}
        </Link>
      </div>
    </div>
  );
}

export default function GuidesPage() {
  const t = useT();
  const { slug } = useParams();
  if (!slug) return <GuideHub />;
  if (!ALL_GUIDES.includes(slug)) return <NotFoundPage />;

  const Icon = GUIDE_ICONS[slug];
  return (
    <section>
      <Link to="/guides" className="text-link back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        {t("guides.back")}
      </Link>
      <PageHeader icon={Icon} title={t(`guides.items.${slug}.title`)} subtitle={t(`guides.items.${slug}.summary`)} />

      {slug === "blackmail" && (
        <div className="stack">
          <Alert variant="warning">{t("assistant.danger")}</Alert>
          <BlackmailExtras />
          <GuideContent slug={slug} />
        </div>
      )}
      {slug === "takedown-letter" && <TakedownLetterTool />}
      {slug === "school-letter" && <SchoolLetterTool />}
      {slug === "help-directory" && <HelpDirectory />}
      {!["blackmail", "takedown-letter", "school-letter", "help-directory"].includes(slug) && (
        <GuideContent key={slug} slug={slug} checklist={CHECKLIST_GUIDES.has(slug)} />
      )}
    </section>
  );
}
