import { useState } from "react";
import { MessageSquareWarning, ScanSearch, UserSearch } from "lucide-react";
import { Alert, PageHeader } from "../components/ui";
import AccountLookup from "../features/accountWatch/AccountLookup";
import MessageChecker from "../features/accountWatch/MessageChecker";
import { useT } from "../i18n/LanguageContext";

const TABS = [
  { id: "message", icon: MessageSquareWarning },
  { id: "account", icon: UserSearch },
];

export default function AnalyzerPage() {
  const t = useT();
  const [tab, setTab] = useState("message");
  const [prefill, setPrefill] = useState(null);
  const [usingDemoData, setUsingDemoData] = useState(false);

  // From the message result: jump to the lookup tab, searching a number if one was found.
  function handleLookupSender(platform, value) {
    setPrefill(value ? { platform, value } : null);
    setTab("account");
  }

  return (
    <section>
      <PageHeader icon={ScanSearch} title={t("modules.analyzer.title")} subtitle={t("modules.analyzer.subtitle")} />

      <div className="tabs" role="tablist" aria-label={t("modules.analyzer.title")}>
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
            {t(`analyzer.tabs.${id}`)}
          </button>
        ))}
      </div>

      {usingDemoData && tab === "account" && (
        <div className="demo-note">
          <Alert variant="info">{t("analyzer.demo")}</Alert>
        </div>
      )}

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "message" ? (
          <MessageChecker onLookupSender={handleLookupSender} />
        ) : (
          <AccountLookup key={prefill ? `${prefill.platform}:${prefill.value}` : "empty"} prefill={prefill} onDemoData={setUsingDemoData} />
        )}
      </div>
    </section>
  );
}
