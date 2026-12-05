import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { EmptyState } from "../components/ui";
import { useT } from "../i18n/LanguageContext";

export default function NotFoundPage() {
  const t = useT();

  return (
    <div className="card">
      <EmptyState
        icon={Compass}
        title={t("notFound.title")}
        action={
          <Link to="/" className="btn btn-primary">
            {t("notFound.back")}
          </Link>
        }
      >
        {t("notFound.text")}
      </EmptyState>
    </div>
  );
}
