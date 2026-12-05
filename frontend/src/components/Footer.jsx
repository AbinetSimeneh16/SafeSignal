import { Link } from "react-router-dom";
import { BarChart3, Building2, Lock, Phone } from "lucide-react";
import { useT } from "../i18n/LanguageContext";

export default function Footer() {
  const t = useT();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p className="footer-privacy">
          <Lock size={16} aria-hidden="true" />
          {t("footer.privacy")}
        </p>
        <p className="muted">{t("quickExit.hint")}</p>
        <p className="footer-links">
          <Link to="/partners" className="text-link">
            <Building2 size={16} aria-hidden="true" />
            {t("nav.partners")}
          </Link>
          <Link to="/impact" className="text-link">
            <BarChart3 size={16} aria-hidden="true" />
            {t("impact.homeLink")}
          </Link>
          <Link to="/ussd" className="text-link">
            <Phone size={16} aria-hidden="true" />
            {t("ussd.homeLink")}
          </Link>
        </p>
       
      </div>
    </footer>
  );
}
