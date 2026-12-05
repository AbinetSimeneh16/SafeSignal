import { useCallback, useEffect, useState } from "react";
import { Download, FileText, Printer, Trash2 } from "lucide-react";
import { Alert, EmptyState, Spinner } from "../../components/ui";
import { useLanguage } from "../../i18n/LanguageContext";
import { useSettings } from "../../services/settings";
import SendToOrganization from "../partners/SendToOrganization";
import VaultPanel from "../vault/VaultPanel";
import { deleteMyIncident, getMyIncidents } from "./incidentsApi";
import { buildEvidenceReport, downloadHtml, printHtml } from "./reportBuilder";

function formatDate(iso, language) {
  try {
    return new Date(iso).toLocaleString(language === "en" ? "en-GB" : `${language}-ET`, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return new Date(iso).toString();
  }
}

export default function EvidenceReport({ refreshKey, onAddIncident }) {
  const { t, language } = useLanguage();
  const [settings] = useSettings();
  const [incidents, setIncidents] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [vault, setVault] = useState({ items: [], selected: new Set() });
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [fingerprint, setFingerprint] = useState(null);
  const [error, setError] = useState(false);

  async function load() {
    try {
      const { incidents: list } = await getMyIncidents();
      setIncidents(list);
      setSelected(new Set(list.map((item) => item.id)));
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const handleVaultChange = useCallback((items, ids) => setVault({ items, selected: ids }), []);

  function toggle(id) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleDelete(id) {
    await deleteMyIncident(id);
    load();
  }

  /** Builds the report from the chosen incidents and vault items. */
  const build = useCallback(async () => {
    const report = await buildEvidenceReport({
      incidents: (incidents || []).filter((item) => selected.has(item.id)),
      vaultItems: vault.items.filter((item) => vault.selected.has(item.id)),
      t,
      language,
      name: name.trim(),
      notes: notes.trim(),
    });
    setFingerprint(report.fingerprint);
    return report;
  }, [incidents, selected, vault, t, language, name, notes]);

  async function handleDownload() {
    const { html, fileName } = await build();
    downloadHtml(html, fileName);
  }

  async function handlePrint() {
    const { html } = await build();
    printHtml(html);
  }

  if (error) return <Alert variant="danger">{t("common.error")}</Alert>;
  if (!incidents) return <Spinner />;

  const vaultChosen = vault.items.filter((item) => vault.selected.has(item.id)).length;
  const nothingSelected = selected.size === 0 && vaultChosen === 0;

  return (
    <div className="stack">
      <VaultPanel onChange={handleVaultChange} />

      {incidents.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FileText}
            title={t("incidents.report.emptyTitle")}
            action={
              <button type="button" className="btn btn-primary" onClick={onAddIncident}>
                {t("incidents.report.emptyAction")}
              </button>
            }
          >
            {t("incidents.report.emptyText")}
          </EmptyState>
        </div>
      ) : (
        <div className="card">
          <h2 className="card-title">
            <FileText size={20} aria-hidden="true" />
            {t("incidents.report.title")}
          </h2>
          <p className="muted">{t("incidents.report.intro")}</p>
          <p className="field-hint">
            {settings.autoDeleteDays
              ? t("incidents.report.autoDelete", { days: settings.autoDeleteDays })
              : t("incidents.report.keepForever")}
          </p>

          <ul className="record-list">
            {incidents.map((item) => (
              <li key={item.id} className="record-item">
                <label className="checkbox">
                  <input type="checkbox" checked={selected.has(item.id)} onChange={() => toggle(item.id)} />
                  <span>
                    <strong>{t(`incidents.categories.${item.category}`)}</strong>
                    {item.pending && <span className="badge badge-medium pending-badge">{t("offline.pending")}</span>}
                    <span className="muted block">
                      {formatDate(item.incident_date, language)} · {t(`incidents.areas.${item.area_name}`)}
                      {item.location_description ? ` · ${item.location_description}` : ""}
                    </span>
                    <span className="record-description">{item.description}</span>
                  </span>
                </label>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleDelete(item.id)}
                  aria-label={`${t("incidents.report.delete")}: ${t(`incidents.categories.${item.category}`)}`}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  {t("incidents.report.delete")}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {(incidents.length > 0 || vault.items.length > 0) && (
        <div className="card">
          <div className="grid grid-2 tight">
            <div className="field">
              <label className="field-label" htmlFor="report-name">{t("incidents.report.name")}</label>
              <input id="report-name" className="input" value={name} onChange={(event) => setName(event.target.value)} autoComplete="off" />
              <span className="field-hint">{t("incidents.report.nameHint")}</span>
            </div>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="report-notes">{t("incidents.report.notes")}</label>
            <textarea id="report-notes" className="textarea textarea-sm" value={notes} onChange={(event) => setNotes(event.target.value)} />
          </div>

          {nothingSelected && <Alert variant="info">{t("incidents.report.selectOne")}</Alert>}

          <div className="row">
            <button type="button" className="btn btn-primary" onClick={handleDownload} disabled={nothingSelected}>
              <Download size={18} aria-hidden="true" />
              {t("incidents.report.download")}
            </button>
            <button type="button" className="btn btn-secondary" onClick={handlePrint} disabled={nothingSelected}>
              <Printer size={18} aria-hidden="true" />
              {t("incidents.report.print")}
            </button>
          </div>
          {fingerprint && (
            <p className="field-hint fingerprint">
              {t("incidents.report.fingerprint")} <code>{fingerprint.slice(0, 16)}…</code>
            </p>
          )}
        </div>
      )}

      <SendToOrganization buildReport={build} disabled={nothingSelected} />
    </div>
  );
}
