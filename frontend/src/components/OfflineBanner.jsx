import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { useT } from "../i18n/LanguageContext";
import { onOutboxChange, pendingItems } from "../services/outbox";

/** Shows when there's no internet: what still works, and how many reports are waiting to be sent. */
export default function OfflineBanner() {
  const t = useT();
  const [offline, setOffline] = useState(typeof navigator !== "undefined" && navigator.onLine === false);
  const [waiting, setWaiting] = useState(() => pendingItems().length);

  useEffect(() => {
    const update = () => setOffline(navigator.onLine === false);
    const updateWaiting = () => setWaiting(pendingItems().length);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    const stop = onOutboxChange(updateWaiting);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      stop();
    };
  }, []);

  if (!offline && waiting === 0) return null;
  return (
    <div className="offline-banner" role="status">
      <div className="container offline-banner-inner">
        <WifiOff size={18} aria-hidden="true" />
        <span>
          {offline ? t("offline.banner") : null}
          {waiting > 0 ? ` ${t("offline.waiting", { count: waiting })}` : null}
        </span>
      </div>
    </div>
  );
}
