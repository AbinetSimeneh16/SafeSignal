/**
 * Builds a printable evidence report (a self-contained HTML document).
 * Includes a SHA-256 fingerprint of the records so later changes can be detected.
 */
import { sha256Hex } from "../../services/sha256";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sha256(text) {
  return sha256Hex(text);
}

function formatDateTime(iso, language) {
  try {
    return new Date(iso).toLocaleString(language === "en" ? "en-GB" : `${language}-ET`, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return new Date(iso).toString();
  }
}

/**
 * @param {object} options { incidents, vaultItems, t, language, name, notes }
 * @returns {Promise<{ html: string, fingerprint: string, fileName: string }>}
 */
export async function buildEvidenceReport({ incidents, vaultItems = [], t, language, name, notes }) {
  const generatedAt = new Date().toISOString();
  const records = incidents.map((item) => ({
    id: item.id,
    incident_date: item.incident_date,
    recorded_at: item.created_at,
    category: item.category,
    area_name: item.area_name,
    location_description: item.location_description,
    description: item.description,
  }));
  const evidence = vaultItems.map((item) => ({
    id: item.id,
    saved_at: item.created_at,
    title: item.title,
    note: item.note,
    link: item.link,
    image: item.image || null,
  }));
  const fingerprint = await sha256(JSON.stringify({ records, evidence, notes: notes || "" }));

  const rows = records
    .map(
      (record, index) => `
      <section class="record">
        <h2>${index + 1}. ${escapeHtml(t(`incidents.categories.${record.category}`))}</h2>
        <table>
          <tr><th>${escapeHtml(t("incidents.report.doc.when"))}</th><td>${escapeHtml(formatDateTime(record.incident_date, language))}</td></tr>
          <tr><th>${escapeHtml(t("incidents.report.doc.where"))}</th><td>${escapeHtml(t(`incidents.areas.${record.area_name}`))}${record.location_description ? ` — ${escapeHtml(record.location_description)}` : ""}</td></tr>
          <tr><th>${escapeHtml(t("incidents.report.doc.recorded"))}</th><td>${escapeHtml(formatDateTime(record.recorded_at, language))}</td></tr>
          <tr><th>${escapeHtml(t("incidents.report.doc.what"))}</th><td class="description">${escapeHtml(record.description)}</td></tr>
          <tr><th>${escapeHtml(t("incidents.report.doc.reference"))}</th><td class="mono">${escapeHtml(record.id)}</td></tr>
        </table>
      </section>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="${escapeHtml(language)}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(t("incidents.report.doc.title"))}</title>
<style>
  body { font-family: "Noto Sans", "Noto Sans Ethiopic", "Nyala", Arial, sans-serif; color: #111; max-width: 780px; margin: 32px auto; padding: 0 24px; line-height: 1.55; }
  header { border-bottom: 3px solid #6b46a3; padding-bottom: 12px; margin-bottom: 20px; }
  h1 { margin: 0 0 4px; font-size: 24px; color: #2d1b45; }
  h2 { font-size: 17px; margin: 0 0 8px; color: #2d1b45; }
  .meta { color: #444; font-size: 13px; }
  .record { border: 1px solid #ccc; border-radius: 8px; padding: 14px 16px; margin-bottom: 16px; page-break-inside: avoid; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th { text-align: left; vertical-align: top; width: 160px; color: #444; font-weight: 600; padding: 4px 8px 4px 0; }
  td { padding: 4px 0; }
  .description { white-space: pre-wrap; }
  .mono { font-family: Consolas, monospace; font-size: 12px; word-break: break-all; }
  .evidence-image { display: block; max-width: 100%; max-height: 900px; margin-top: 10px; border: 1px solid #ccc; border-radius: 6px; }
  .notes { white-space: pre-wrap; border-left: 4px solid #6b46a3; padding: 8px 12px; background: #f6f2fb; }
  footer { margin-top: 28px; border-top: 1px solid #ccc; padding-top: 12px; font-size: 12px; color: #444; }
  @media print { body { margin: 0 auto; } }
</style>
</head>
<body>
<header>
  <h1>${escapeHtml(t("incidents.report.doc.title"))}</h1>
  <div class="meta">${escapeHtml(t("incidents.report.doc.generated", { date: formatDateTime(generatedAt, language) }))}</div>
  ${name ? `<div class="meta">${escapeHtml(t("incidents.report.doc.preparedBy", { name }))}</div>` : ""}
  <div class="meta">${escapeHtml(t("incidents.report.doc.count", { count: records.length }))}${evidence.length ? ` · ${escapeHtml(t("vault.items", { count: evidence.length }))}` : ""}</div>
</header>
${rows}
${evidence.length ? `<h2>${escapeHtml(t("evidenceExtra.vaultSection"))}</h2>` + evidence
    .map(
      (item, index) => `
      <section class="record">
        <h2>E${index + 1}. ${escapeHtml(item.title || "")}</h2>
        <table>
          <tr><th>${escapeHtml(t("incidents.report.doc.recorded"))}</th><td>${escapeHtml(formatDateTime(item.saved_at, language))}</td></tr>
          ${item.link ? `<tr><th>Link</th><td class="mono">${escapeHtml(item.link)}</td></tr>` : ""}
          ${item.note ? `<tr><th>${escapeHtml(t("incidents.report.doc.what"))}</th><td class="description">${escapeHtml(item.note)}</td></tr>` : ""}
          <tr><th>${escapeHtml(t("incidents.report.doc.reference"))}</th><td class="mono">${escapeHtml(item.id)}</td></tr>
        </table>
        ${item.image && item.image.startsWith("data:image/") ? `<img class="evidence-image" src="${item.image}" alt="">` : ""}
      </section>`
    )
    .join("") : ""}
${notes ? `<h2>${escapeHtml(t("incidents.report.doc.notes"))}</h2><div class="notes">${escapeHtml(notes)}</div>` : ""}
<footer>
  <p><strong>${escapeHtml(t("incidents.report.doc.fingerprint"))}</strong><br><span class="mono">SHA-256: ${fingerprint}</span></p>
  <p>${escapeHtml(t("incidents.report.doc.disclaimer"))}</p>
</footer>
</body>
</html>`;

  const fileName = `SafeSignal-evidence-report-${generatedAt.slice(0, 10)}.html`;
  return { html, fingerprint, fileName };
}

export function downloadHtml(html, fileName) {
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Opens the browser's print dialog for the report (choose "Save as PDF" there). */
export function printHtml(html) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.position = "fixed";
  frame.style.width = "0";
  frame.style.height = "0";
  frame.style.border = "0";
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  doc.open();
  doc.write(html);
  doc.close();
  frame.onload = () => {
    frame.contentWindow.focus();
    frame.contentWindow.print();
    setTimeout(() => frame.remove(), 1000);
  };
}
