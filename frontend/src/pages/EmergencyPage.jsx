import { useCallback, useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import { Alert, PageHeader, Spinner } from "../components/ui";
import ActiveCheckin from "../features/emergency/ActiveCheckin";
import ContactsCard from "../features/emergency/ContactsCard";
import DemoPanel from "../features/emergency/DemoPanel";
import { getEmergencyState } from "../features/emergency/emergencyApi";
import PinSetup from "../features/emergency/PinSetup";
import StartCheckin from "../features/emergency/StartCheckin";
import { useT } from "../i18n/LanguageContext";

const REFRESH_MS = 15000; // re-check status while a check-in is running

export default function EmergencyPage() {
  const t = useT();
  const [state, setState] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [flash, setFlash] = useState(null); // { variant, text }

  const refresh = useCallback(async () => {
    try {
      setState(await getEmergencyState());
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const checkinRunning = state?.checkin?.status === "ACTIVE";
  useEffect(() => {
    if (!checkinRunning) return undefined;
    const timer = setInterval(refresh, REFRESH_MS);
    return () => clearInterval(timer);
  }, [checkinRunning, refresh]);

  if (loadError && !state) {
    return (
      <section>
        <PageHeader icon={BellRing} title={t("modules.emergency.title")} />
        <Alert variant="danger">{t("common.error")}</Alert>
        <button type="button" className="btn btn-primary" onClick={refresh}>{t("common.retry")}</button>
      </section>
    );
  }

  if (!state) return <Spinner />;

  const { contacts, checkin, hasPins, log, demo } = state;
  const checkinContact = checkin ? contacts.find((contact) => contact.id === checkin.contact_id) : null;

  return (
    <section className="stack-lg">
      <PageHeader icon={BellRing} title={t("modules.emergency.title")} subtitle={t("modules.emergency.subtitle")} />

      {demo && <Alert variant="info">{t("emergency.demo")}</Alert>}
      {flash && (
        <Alert variant={flash.variant}>
          {flash.text}
        </Alert>
      )}

      {checkin ? (
        <ActiveCheckin
          checkin={checkin}
          contact={checkinContact}
          isDemo={demo}
          onChanged={refresh}
          onFinished={(text) => {
            setFlash({ variant: "success", text });
            refresh();
          }}
        />
      ) : (
        <StartCheckin
          contacts={contacts}
          hasPins={hasPins}
          onStarted={(notice) => {
            setFlash(notice ? { variant: "warning", text: notice } : null);
            refresh();
          }}
        />
      )}

      <div className="grid grid-2 align-start">
        <ContactsCard contacts={contacts} onChanged={refresh} />
        <PinSetup hasPins={hasPins} onSaved={refresh} />
      </div>

      {demo && <DemoPanel contacts={contacts} checkin={checkin} log={log} onChanged={refresh} />}
    </section>
  );
}
