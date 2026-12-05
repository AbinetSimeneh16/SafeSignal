import { useEffect, useState } from "react";
import { ExternalLink, Phone } from "lucide-react";
import { Alert } from "../../components/ui";
import { useT } from "../../i18n/LanguageContext";
import { listOrganizations } from "../partners/partnersApi";

/**
 * Emergency numbers and support organizations in Ethiopia.
 * Checked Dec 2026: 991/907/939 from Wikipedia and travel advice; EWLA 7711 and office number from
 * ewla-et.org (2026 posts); MSI 8044 from msichoices.org; one-stop centres from UK government
 * survivor guidance. The Alegnta hotline (6388) closed in 2025 and was removed. AWSAD's phone number
 * could not be confirmed, so only its website is shown.
 */
const EMERGENCY = [
  { key: "police", phone: "991" },
  { key: "ambulance", phone: "907" },
  { key: "fire", phone: "939" },
];

const ORGANIZATIONS = [
  { key: "ewla", phone: "7711", website: "https://ewla-et.org" },
  { key: "ewlaOffice", phone: "+251115508783" },
  { key: "oneStop" },
  { key: "msi", phone: "8044", website: "https://www.mariestopes.org.et" },
  { key: "awsad", website: "https://www.awsadethiopia.org" },
];

function Entry({ name, text, phone, website }) {
  const t = useT();
  return (
    <li className="directory-item">
      <div>
        <strong>{name}</strong>
        {text && <p className="muted">{text}</p>}
      </div>
      <div className="row">
        {phone && (
          <a href={`tel:${phone.replace(/\s/g, "")}`} className="btn btn-secondary btn-sm">
            <Phone size={16} aria-hidden="true" />
            {t("guides.items.help-directory.call")} {phone}
          </a>
        )}
        {website && (
          <a href={website} target="_blank" rel="noreferrer noopener" className="btn btn-ghost btn-sm">
            <ExternalLink size={16} aria-hidden="true" />
            {t("guides.items.help-directory.website")}
          </a>
        )}
      </div>
    </li>
  );
}

export default function HelpDirectory() {
  const t = useT();
  const [partners, setPartners] = useState([]);

  useEffect(() => {
    listOrganizations()
      .then(({ organizations }) => setPartners(organizations))
      .catch(() => setPartners([]));
  }, []);

  const base = "guides.items.help-directory";
  return (
    <div className="stack">
      <section className="card">
        <h2>{t(`${base}.emergency`)}</h2>
        <ul className="directory-list">
          {EMERGENCY.map(({ key, phone }) => (
            <Entry key={key} name={t(`${base}.entries.${key}.name`)} text={t(`${base}.entries.${key}.text`)} phone={phone} />
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>{t(`${base}.organizations`)}</h2>
        <ul className="directory-list">
          {ORGANIZATIONS.map(({ key, phone, website }) => (
            <Entry
              key={key}
              name={t(`${base}.entries.${key}.name`)}
              text={t(`${base}.entries.${key}.text`)}
              phone={phone}
              website={website}
            />
          ))}
        </ul>
        <Alert variant="info">{t("guides.verifyNote")}</Alert>
      </section>
      {partners.length > 0 && (
        <section className="card">
          <h2>{t(`${base}.partnerOrgs`)}</h2>
          <ul className="directory-list">
            {partners.map((org) => (
              <Entry
                key={org.id}
                name={org.is_demo ? `${org.name} · ${t(`${base}.demoLabel`)}` : org.name}
                text={[org.services, org.languages].filter(Boolean).join(" · ")}
                phone={org.phone}
                website={org.website}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
