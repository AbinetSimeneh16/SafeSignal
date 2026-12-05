import { LogOut } from "lucide-react";
import { quickExit, useQuickExitShortcut } from "../hooks/useQuickExit";
import { useT } from "../i18n/LanguageContext";

/** Always-visible exit button + the double-Esc keyboard shortcut. Rendered once in App. */
export default function QuickExit() {
  const t = useT();
  useQuickExitShortcut();

  return (
    <button
      type="button"
      className="quick-exit"
      onClick={quickExit}
      title={t("quickExit.hint")}
      aria-label={`${t("quickExit.button")}. ${t("quickExit.hint")}`}
    >
      <LogOut size={18} aria-hidden="true" />
      <span>{t("quickExit.button")}</span>
    </button>
  );
}
