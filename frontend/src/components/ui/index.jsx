/**
 * Shared UI building blocks. Import what you need:
 *   import { PageHeader, Alert, Spinner, EmptyState } from "../components/ui";
 *
 * For buttons, inputs, cards and badges, use the CSS classes documented in docs/frontend-guide.md.
 */
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { useT } from "../../i18n/LanguageContext";

export function PageHeader({ title, subtitle, icon: Icon, actions }) {
  return (
    <header className="page-header">
      <div className="page-header-text">
        {Icon && (
          <span className="page-header-icon" aria-hidden="true">
            <Icon size={24} />
          </span>
        )}
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </header>
  );
}

const alertIcons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
};

/** variant: "info" | "success" | "warning" | "danger" */
export function Alert({ variant = "info", title, children }) {
  const Icon = alertIcons[variant] || Info;
  return (
    <div className={`alert alert-${variant}`} role={variant === "danger" ? "alert" : "status"}>
      <Icon size={20} aria-hidden="true" className="alert-icon" />
      <div>
        {title && <p className="alert-title">{title}</p>}
        {children && <div className="alert-body">{children}</div>}
      </div>
    </div>
  );
}

export function Spinner({ label }) {
  const t = useT();
  return (
    <div className="spinner-wrap" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label || t("common.loading")}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="empty-state">
      {Icon && <Icon size={40} aria-hidden="true" className="empty-state-icon" />}
      {title && <h2>{title}</h2>}
      {children && <p className="muted">{children}</p>}
      {action}
    </div>
  );
}
