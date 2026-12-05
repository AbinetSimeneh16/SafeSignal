/**
 * Incidents API with demo fallback.
 *
 * Privacy rules built into the design:
 * - Area alerts only show an area once it has at least MIN_REPORTS_TO_SHOW reports,
 *   so a single report can't point to one person.
 * - Only the area (sub-city) and a general landmark are collected, never an exact address.
 * - Your own reports are kept so you can build an evidence report; they are auto-deleted
 *   after the period chosen on My Account.
 * Expected backend shapes: docs/api-contract.md.
 */
import { apiRequest } from "../../services/api";
import { FORCE_MOCKS, withDemoFallback } from "../../services/demoFallback";
import { isOffline, pendingItems, queueItem, registerSender, removeQueued } from "../../services/outbox";
import { getSettings } from "../../services/settings";

export const MIN_REPORTS_TO_SHOW = 3;

export const INCIDENT_CATEGORIES = [
  "VERBAL_HARASSMENT",
  "PHYSICAL_HARASSMENT",
  "FOLLOWED",
  "THEFT",
  "UNSAFE_TRANSPORT",
  "UNSAFE_PLACE",
  "ONLINE_MEETUP",
  "OTHER",
];

// Addis Ababa sub-cities. Translated names live in translations.js under incidents.areas.
export const AREAS = [
  "ADDIS_KETEMA",
  "AKAKY_KALITI",
  "ARADA",
  "BOLE",
  "GULELE",
  "KIRKOS",
  "KOLFE_KERANIO",
  "LEMI_KURA",
  "LIDETA",
  "NIFAS_SILK_LAFTO",
  "YEKA",
];

export const PERIOD_OPTIONS = [7, 30, 90];
const TIME_SLOTS = ["morning", "afternoon", "evening", "night"];

export function timeSlot(iso) {
  const hour = new Date(iso).getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

// ---------------------------------------------------------------- demo data

function hoursAgo(hours) {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

/** Anonymous community reports used for the demo (area + category + time only). */
function seedCommunityReports() {
  const rows = [
    ["BOLE", "VERBAL_HARASSMENT", [20, 44, 70, 140, 300, 410]],
    ["BOLE", "UNSAFE_TRANSPORT", [30, 96, 200, 520]],
    ["BOLE", "ONLINE_MEETUP", [60, 260]],
    ["BOLE", "THEFT", [26, 1500]],
    ["ARADA", "THEFT", [10, 80, 170]],
    ["ARADA", "FOLLOWED", [50, 330]],
    ["KIRKOS", "UNSAFE_PLACE", [22, 150, 380]],
    ["KIRKOS", "VERBAL_HARASSMENT", [90]],
    ["YEKA", "PHYSICAL_HARASSMENT", [40, 600]],
    ["LIDETA", "THEFT", [12]],
  ];
  // Spread demo times across the evening/night so the time-of-day pattern is realistic.
  return rows.flatMap(([area, category, ages]) =>
    ages.map((age) => {
      const date = new Date(hoursAgo(age));
      date.setHours([19, 20, 21, 22, 18, 13][age % 6], 0, 0, 0);
      if (date.getTime() > Date.now()) date.setDate(date.getDate() - 1); // never in the future
      return { area_name: area, category, incident_date: date.toISOString() };
    })
  );
}

const COMMUNITY = seedCommunityReports();
const MINE_KEY = "safesignal_my_incidents";

function newId() {
  return typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
}

function loadMine() {
  try {
    return JSON.parse(localStorage.getItem(MINE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveMine(list) {
  try {
    localStorage.setItem(MINE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors.
  }
}

/** Apply the auto-delete setting to reports saved on this device. */
function purgeOldMine() {
  const days = getSettings().autoDeleteDays;
  const list = loadMine();
  if (!days) return list;
  const cutoff = Date.now() - days * 24 * 3600 * 1000;
  const kept = list.filter((item) => new Date(item.created_at).getTime() >= cutoff);
  if (kept.length !== list.length) saveMine(kept);
  return kept;
}

function summarize(reports, area, days) {
  const cutoff = Date.now() - days * 24 * 3600 * 1000;
  const inArea = reports.filter(
    (report) => report.area_name === area && new Date(report.incident_date).getTime() >= cutoff
  );
  if (inArea.length < MIN_REPORTS_TO_SHOW) {
    return { area_name: area, days, total: inArea.length, threshold_met: false, categories: {}, time_of_day: {} };
  }
  const categories = {};
  const timeOfDay = Object.fromEntries(TIME_SLOTS.map((slot) => [slot, 0]));
  for (const report of inArea) {
    categories[report.category] = (categories[report.category] || 0) + 1;
    timeOfDay[timeSlot(report.incident_date)] += 1;
  }
  return { area_name: area, days, total: inArea.length, threshold_met: true, categories, time_of_day: timeOfDay };
}

// ---------------------------------------------------------------- public functions

export function getAreaSummary(area, days) {
  const params = new URLSearchParams({ area, days: String(days) });
  return withDemoFallback(
    async () => ({ summary: await apiRequest(`/incidents/summary/?${params}`) }),
    async () => {
      const shared = loadMine().filter((item) => item.visibility === "COMMUNITY");
      return { summary: summarize([...COMMUNITY, ...shared], area, days) };
    }
  );
}

/** Reports made offline that haven't been sent yet (shown with a "waiting to send" label). */
function pendingIncidents() {
  return pendingItems("incident").map((item) => ({ ...item.payload, id: item.id, created_at: item.queued_at, pending: true }));
}

export async function getMyIncidents() {
  const result = await withDemoFallback(
    async () => {
      const data = await apiRequest("/incidents/?mine=true");
      return { incidents: data.results ?? data };
    },
    async () => ({ incidents: purgeOldMine().sort((a, b) => b.incident_date.localeCompare(a.incident_date)) })
  );
  return { ...result, incidents: [...pendingIncidents(), ...result.incidents] };
}

/** incident = { category, area_name, location_description, description, incident_date, visibility } */
export function submitIncident(incident) {
  // No internet: keep it on this device and send it automatically later.
  if (isOffline() && !FORCE_MOCKS) {
    const item = queueItem("incident", incident);
    return Promise.resolve({ incident: { ...incident, id: item.id, created_at: item.queued_at, pending: true }, queued: true, demo: false });
  }
  return sendIncident(incident);
}

function sendIncident(incident) {
  return withDemoFallback(
    async () => ({ incident: await apiRequest("/incidents/", { method: "POST", body: JSON.stringify(incident) }) }),
    async () => {
      const created = { id: newId(), created_at: new Date().toISOString(), ...incident };
      saveMine([created, ...loadMine()]);
      return { incident: created };
    }
  );
}

export function deleteMyIncident(id) {
  if (pendingItems("incident").some((item) => item.id === id)) {
    removeQueued(id);
    return Promise.resolve({});
  }
  return withDemoFallback(
    () => apiRequest(`/incidents/${id}/`, { method: "DELETE" }).then(() => ({})),
    async () => {
      saveMine(loadMine().filter((item) => item.id !== id));
      return {};
    }
  );
}

registerSender("incident", sendIncident);
