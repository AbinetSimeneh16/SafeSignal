/**
 * Account Watch API calls, with a demo-data fallback.
 *
 * If the backend endpoint isn't ready (server offline, 404, 405 or 501), the
 * functions answer from the demo data below and set `demo: true`, so the page
 * still works for the hackathon demo. Set VITE_USE_MOCKS=true in .env to always use demo data.
 *
 * Expected backend shapes are documented in docs/api-contract.md.
 */
import { apiRequest } from "../../services/api";
import { withDemoFallback } from "../../services/demoFallback";

export const REPORT_CATEGORIES = ["THREAT", "BLACKMAIL", "STALKING", "HARASSMENT", "SCAM", "PHISHING", "OTHER"];

const DAILY_REPORT_LIMIT = 5;

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

// Demo accounts used for the hackathon demo story.
const demoAccounts = {
  "TELEGRAM:abebe_1": {
    platform: "TELEGRAM",
    identifier: "abebe_1",
    report_count: 14,
    last_reported_at: daysAgo(2),
    categories: { SCAM: 10, PHISHING: 4 },
  },
  "PHONE:+251911223344": {
    platform: "PHONE",
    identifier: "+251911223344",
    report_count: 9,
    last_reported_at: daysAgo(1),
    categories: { SCAM: 7, URGENCY: 2 },
  },
  "INSTAGRAM:fake.model.agency": {
    platform: "INSTAGRAM",
    identifier: "fake.model.agency",
    report_count: 6,
    last_reported_at: daysAgo(5),
    categories: { BLACKMAIL: 4, HARASSMENT: 2 },
  },
  "FACEBOOK:selam.jobs.et": {
    platform: "FACEBOOK",
    identifier: "selam.jobs.et",
    report_count: 4,
    last_reported_at: daysAgo(9),
    categories: { PHISHING: 3, SCAM: 1 },
  },
};

/**
 * Look up an already-normalized account.
 * Resolves to { account: {...} | null, demo }.
 */
export function lookupAccount(platform, identifier) {
  const params = new URLSearchParams({ platform, q: identifier });
  return withDemoFallback(
    async () => {
      const data = await apiRequest(`/account-watch/accounts/?${params}`);
      return { account: data.account ?? null };
    },
    async () => ({ account: demoAccounts[`${platform}:${identifier}`] ?? null })
  );
}

// ---- Client-side duplicate and rate-limit checks ----
// Kept in sessionStorage (cleared by quick exit), so the list of reported accounts
// doesn't stay on a shared device. The backend must enforce the same rules.
const SESSION_KEY = "safesignal_report_session";

function readSession() {
  try {
    const data = JSON.parse(sessionStorage.getItem(SESSION_KEY)) || {};
    const today = new Date().toDateString();
    return data.date === today ? data : { date: today, count: 0, accounts: [] };
  } catch {
    return { date: new Date().toDateString(), count: 0, accounts: [] };
  }
}

function writeSession(data) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors.
  }
}

/** Returns a translation key if the user can't report right now, otherwise null. */
export function checkReportAllowed(platform, identifier) {
  const session = readSession();
  if (session.accounts.includes(`${platform}:${identifier}`)) return "analyzer.report.duplicate";
  if (session.count >= DAILY_REPORT_LIMIT) return "analyzer.report.limit";
  return null;
}

/**
 * Submit a report. `report` = { platform, identifier, category, evidence_text, share_message }.
 * Resolves to { report_count, demo }.
 */
export async function submitReport(report) {
  const blocked = checkReportAllowed(report.platform, report.identifier);
  if (blocked) {
    const error = new Error(blocked);
    error.translationKey = blocked;
    throw error;
  }

  const result = await withDemoFallback(
    async () => {
      try {
        const data = await apiRequest("/account-watch/reports/", {
          method: "POST",
          body: JSON.stringify(report),
        });
        return { report_count: data.report_count };
      } catch (error) {
        if (error.status === 409) error.translationKey = "analyzer.report.duplicate";
        if (error.status === 429) error.translationKey = "analyzer.report.limit";
        throw error;
      }
    },
    async () => {
      const key = `${report.platform}:${report.identifier}`;
      const existing = demoAccounts[key] || {
        platform: report.platform,
        identifier: report.identifier,
        report_count: 0,
        categories: {},
      };
      existing.report_count += 1;
      existing.last_reported_at = new Date().toISOString();
      existing.categories[report.category] = (existing.categories[report.category] || 0) + 1;
      demoAccounts[key] = existing;
      return { report_count: existing.report_count };
    }
  );

  const session = readSession();
  writeSession({
    date: session.date,
    count: session.count + 1,
    accounts: [...session.accounts, `${report.platform}:${report.identifier}`],
  });
  return result;
}
