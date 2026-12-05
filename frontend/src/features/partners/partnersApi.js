/**
 * Organizations, referrals and the partner dashboard, with demo fallbacks.
 * Expected backend shapes: docs/api-contract.md (Partners section).
 */
import { apiRequest } from "../../services/api";
import { withDemoFallback } from "../../services/demoFallback";
import { createOrganizationKey, hasPrivateKey, isE2ESupported } from "../../services/e2e";

const DEMO_ORGS = [
  {
    id: "demo-org-1",
    name: "SafeSignal Demo Support Centre (example)",
    kind: "NGO",
    description: "Example organization for the demo.",
    services: "Legal advice, counselling, help reporting to platforms",
    languages: "Amharic, English, Tigrinya",
    phone: "",
    email: "",
    website: "",
    is_demo: true,
    accepts_referrals: true,
  },
  {
    id: "demo-org-2",
    name: "Demo University Gender Office (example)",
    kind: "UNIVERSITY",
    description: "Example university office for the demo.",
    services: "Academic support, reporting harassment",
    languages: "Amharic, English",
    phone: "",
    email: "",
    website: "",
    is_demo: true,
    accepts_referrals: true,
  },
];

const DEMO_REFERRALS_KEY = "safesignal_demo_referrals";

function loadDemoReferrals() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_REFERRALS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveDemoReferrals(list) {
  try {
    localStorage.setItem(DEMO_REFERRALS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function listOrganizations(referralsOnly = false) {
  return withDemoFallback(
    async () => ({ organizations: await apiRequest(`/partners/organizations/${referralsOnly ? "?referrals=true" : ""}`) }),
    async () => ({ organizations: await demoOrganizationsWithKey() })
  );
}

/**
 * Demo only: the first demo organization gets an encryption key made in this browser,
 * so the end-to-end encrypted flow can be shown without a backend.
 */
const DEMO_KEY_STORAGE = "safesignal_demo_org_public_key";
async function demoOrganizationsWithKey() {
  try {
    if (!isE2ESupported()) return DEMO_ORGS;
    let publicKey = localStorage.getItem(DEMO_KEY_STORAGE);
    if (!publicKey || !(await hasPrivateKey(DEMO_ORGS[0].id))) {
      publicKey = (await createOrganizationKey(DEMO_ORGS[0].id)).publicKey;
      localStorage.setItem(DEMO_KEY_STORAGE, publicKey);
    }
    return [{ ...DEMO_ORGS[0], public_key: publicKey }, ...DEMO_ORGS.slice(1)];
  } catch {
    return DEMO_ORGS;
  }
}

export function sendReferral(referral) {
  return withDemoFallback(
    async () => ({ referral: await apiRequest("/partners/referrals/", { method: "POST", body: JSON.stringify(referral) }) }),
    async () => {
      const organization = DEMO_ORGS.find((item) => item.id === referral.organization_id) || DEMO_ORGS[0];
      const created = {
        id: `demo-ref-${Date.now()}`,
        organization,
        message: referral.encrypted_payload ? "" : referral.message,
        contact_method: referral.encrypted_payload ? "NONE" : referral.contact_method,
        is_encrypted: Boolean(referral.encrypted_payload),
        encrypted_payload: referral.encrypted_payload || "",
        status: "NEW",
        organization_reply: "",
        created_at: new Date().toISOString(),
      };
      saveDemoReferrals([created, ...loadDemoReferrals()]);
      return { referral: created };
    }
  );
}

export function myReferrals() {
  return withDemoFallback(
    async () => ({ referrals: await apiRequest("/partners/referrals/") }),
    async () => ({ referrals: loadDemoReferrals() })
  );
}

export function withdrawReferral(id) {
  return withDemoFallback(
    () => apiRequest(`/partners/referrals/${id}/`, { method: "DELETE" }).then(() => ({})),
    async () => {
      saveDemoReferrals(loadDemoReferrals().filter((item) => item.id !== id));
      return {};
    }
  );
}

// ---- partner (organization staff) side: real backend only

export async function partnerMe() {
  try {
    return await apiRequest("/partners/me/");
  } catch {
    return { organizations: [] };
  }
}

export function partnerStats(days) {
  return apiRequest(`/partners/stats/?days=${days}`);
}

export function partnerInbox() {
  return apiRequest("/partners/inbox/");
}

export function partnerReferral(id) {
  return apiRequest(`/partners/inbox/${id}/`);
}

export function uploadOrganizationKey(organizationId, publicKey, replace = false) {
  return apiRequest("/partners/me/key/", {
    method: "PUT",
    body: JSON.stringify({ organization_id: organizationId, public_key: publicKey, replace }),
  });
}

export function updatePartnerReferral(id, changes) {
  return apiRequest(`/partners/inbox/${id}/`, { method: "PATCH", body: JSON.stringify(changes) });
}
