import { Hammer } from "lucide-react";
import { EmptyState, PageHeader } from "../components/ui";
import { useT } from "../i18n/LanguageContext";

/**
 * Temporary page for a module that is still being built.
 * moduleKey matches the keys under "modules" in i18n/translations.js.
 */
export default function ModulePlaceholder({ moduleKey, icon, owner }) {
  const t = useT();

  return (
    <section>
      <PageHeader
        icon={icon}
        title={t(`modules.${moduleKey}.title`)}
        subtitle={t(`modules.${moduleKey}.subtitle`)}
      />
      <div className="card">
        <EmptyState icon={Hammer} title={t("common.comingSoon")}>
          {t("placeholder.text", { module: owner })}
        </EmptyState>
      </div>
    </section>
  );
}
