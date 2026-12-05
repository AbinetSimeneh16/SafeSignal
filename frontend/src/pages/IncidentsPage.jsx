import { useLocation } from "react-router-dom";
import { useCallback, useState } from "react";
import { FileText, MapPin, PenLine } from "lucide-react";
import { Alert, PageHeader } from "../components/ui";
import AreaAlerts from "../features/incidents/AreaAlerts";
import EvidenceReport from "../features/incidents/EvidenceReport";
import IncidentForm from "../features/incidents/IncidentForm";
import { useT } from "../i18n/LanguageContext";

const TABS = [
  { id: "report", icon: PenLine },
  { id: "alerts", icon: MapPin },
  { id: "evidence", icon: FileText },
];

export default function IncidentsPage() {
  const t = useT();
  const { search } = useLocation();
  // Other pages can open a tab directly, e.g. /incidents?tab=evidence
  const [tab, setTab] = useState(() => {
    const requested = new URLSearchParams(search).get("tab");
    return TABS.some((item) => item.id === requested) ? requested : "report";
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const [usingDemoData, setUsingDemoData] = useState(false);
  const handleDemo = useCallback((demo) => setUsingDemoData(demo), []);

  return (
    <section>
      <PageHeader icon={MapPin} title={t("modules.incidents.title")} subtitle={t("modules.incidents.subtitle")} />

      <div className="tabs" role="tablist" aria-label={t("modules.incidents.title")}>
        {TABS.map(({ id, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            className={tab === id ? "tab active" : "tab"}
            onClick={() => setTab(id)}
          >
            <Icon size={18} aria-hidden="true" />
            {t(`incidents.tabs.${id}`)}
          </button>
        ))}
      </div>

      {usingDemoData && tab === "alerts" && (
        <div className="demo-note">
          <Alert variant="info">{t("incidents.demo")}</Alert>
        </div>
      )}

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "report" && (
          <IncidentForm onSubmitted={() => setRefreshKey((key) => key + 1)} onOpenReport={() => setTab("evidence")} />
        )}
        {tab === "alerts" && <AreaAlerts refreshKey={refreshKey} onDemoData={handleDemo} />}
        {tab === "evidence" && <EvidenceReport refreshKey={refreshKey} onAddIncident={() => setTab("report")} />}
      </div>
    </section>
  );
}
