import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  FileWarning,
  Radar,
  BellRing,
  EyeOff,
  LogOut,
  MapPin,
  Phone,
  ScanSearch,
  ShieldCheck,
  Smartphone,
  Trash2,
  Users,
} from "lucide-react";
import { Alert } from "../components/ui";
import { useT } from "../i18n/LanguageContext";
import { apiRequest } from "../services/api";

const pillars = [
  { key: "detect", to: "/analyzer", icon: ScanSearch },
  { key: "report", to: "/incidents", icon: MapPin },
  { key: "protect", to: "/emergency", icon: BellRing },
  { key: "connect", to: "/community", icon: Users },
];

// Ethiopian emergency numbers (checked against several public sources, Dec 2026).
const EMERGENCY_NUMBERS = [
  { key: "police", number: "991" },
  { key: "ambulance", number: "907" },
  { key: "fire", number: "939" },
];

const QUICK_HELP = [
  { to: "/guides/blackmail", labelKey: "guides.items.blackmail.title", icon: FileWarning },
  { to: "/guides/tracking", labelKey: "guides.items.tracking.title", icon: Radar },
  { to: "/assistant", labelKey: "assistant.title", icon: Bot },
  { to: "/guides", labelKey: "guides.pageTitle", icon: BookOpen },
  { to: "/ussd", labelKey: "ussd.homeLink", icon: Phone },
  { to: "/impact", labelKey: "impact.homeLink", icon: BarChart3 },
];

const privacyPoints = [
  { key: "choose", icon: EyeOff },
  { key: "device", icon: Smartphone },
  { key: "delete", icon: Trash2 },
  { key: "exit", icon: LogOut },
];

/** Small backend check shown only while developing (hidden in the production build). */
function DevBackendStatus() {
  const t = useT();
  const [status, setStatus] = useState(null);

  useEffect(() => {
    apiRequest("/health/")
      .then((data) => setStatus(data.status || "ok"))
      .catch(() => setStatus("offline"));
  }, []);

  const label = status === null ? t("home.devChecking") : status === "offline" ? t("home.devOffline") : status;
  return (
    <p className="dev-status">
      {t("home.devStatus")}: <strong>{label}</strong>
    </p>
  );
}

export default function HomePage() {
  const t = useT();

  return (
    <div className="stack-lg">
      <section className="hero">
        <p className="eyebrow">
          <ShieldCheck size={16} aria-hidden="true" />
          {t("home.eyebrow")}
        </p>
        <h1>{t("home.title")}</h1>
        <p className="hero-subtitle">{t("home.subtitle")}</p>
        <div className="hero-actions">
          <Link to="/analyzer" className="btn btn-primary btn-lg">
            {t("home.ctaPrimary")}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link to="/emergency" className="btn btn-secondary btn-lg">
            {t("home.ctaSecondary")}
          </Link>
        </div>
      </section>

      <section className="quick-help" aria-label={t("nav.guides")}>
        {QUICK_HELP.map(({ to, labelKey, icon: Icon }) => (
          <Link key={to} to={to} className="quick-help-link">
            <Icon size={18} aria-hidden="true" />
            {t(labelKey)}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        ))}
      </section>

      <section aria-labelledby="pillars-title">
        <h2 id="pillars-title" className="section-title">
          {t("home.pillarsTitle")}
        </h2>
        <div className="grid grid-4">
          {pillars.map(({ key, to, icon: Icon }) => (
            <article key={key} className="card pillar-card">
              <span className="pillar-icon" aria-hidden="true">
                <Icon size={24} />
              </span>
              <h3>{t(`home.pillars.${key}.title`)}</h3>
              <p className="muted">{t(`home.pillars.${key}.text`)}</p>
              <Link to={to} className="text-link">
                {t(`home.pillars.${key}.link`)}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="card privacy-card" aria-labelledby="privacy-title">
        <h2 id="privacy-title" className="section-title">
          {t("home.privacyTitle")}
        </h2>
        <ul className="privacy-list">
          {privacyPoints.map(({ key, icon: Icon }) => (
            <li key={key}>
              <Icon size={20} aria-hidden="true" />
              <span>{t(`home.privacy.${key}`)}</span>
            </li>
          ))}
        </ul>
      </section>

      <Alert variant="warning" title={t("home.dangerTitle")}>
        <p>{t("home.dangerText")}</p>
        <p className="emergency-numbers">
          {EMERGENCY_NUMBERS.map(({ key, number }) => (
            <a key={key} href={`tel:${number}`} className="emergency-number">
              <Phone size={16} aria-hidden="true" />
              {t(`home.numbers.${key}`)} <strong>{number}</strong>
            </a>
          ))}
        </p>
      </Alert>


    </div>
  );
}
