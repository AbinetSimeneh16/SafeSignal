import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, Shield, X } from "lucide-react";
import { useT } from "../i18n/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";

const navItems = [
  { to: "/", labelKey: "nav.home" },
  { to: "/guides", labelKey: "nav.guides" },
  { to: "/analyzer", labelKey: "nav.analyzer" },
  { to: "/incidents", labelKey: "nav.incidents" },
  { to: "/emergency", labelKey: "nav.emergency" },
  { to: "/community", labelKey: "nav.community" },
  { to: "/assistant", labelKey: "nav.assistant" },
  { to: "/auth", labelKey: "nav.account" },
];

export default function Navbar() {
  const t = useT();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu after navigating.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="brand">
          <Shield size={22} aria-hidden="true" />
          <span>{t("app.name")}</span>
        </Link>

        <div className="navbar-actions">
          <LanguageSwitcher />
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <nav id="main-nav" className={menuOpen ? "nav-links open" : "nav-links"} aria-label={t("nav.main")}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
