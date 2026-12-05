/**
 * Emergency contacts & safety check-ins API, with a demo fallback.
 *
 * IMPORTANT: in the real app the SERVER owns the timer and sends the alert,
 * because the user's phone may be off, taken, or out of battery. The demo
 * mode below simulates the server in the browser (saved in localStorage) so
 * the flow can be shown on stage. Expected backend shapes: docs/api-contract.md.
 *
 * Duress PIN: confirm/cancel always answer {status: "confirmed"/"cancelled"},
 * even when the emergency PIN was used, so nobody watching can tell.
 */
import { apiRequest } from "../../services/api";
import { withDemoFallback } from "../../services/demoFallback";
import { sha256Hex } from "../../services/sha256";

export const CHANNELS = ["SMS", "TELEGRAM", "EMAIL"];
export const DURATION_OPTIONS = [15, 30, 60, 120, 240]; // minutes
export const GRACE_OPTIONS = [5, 10, 15];
export const EXTEND_MINUTES = 15;

// ---------------------------------------------------------------- real API

async function realGetState() {
  const [contacts, checkins, pins] = await Promise.all([
    apiRequest("/emergency/contacts/"),
    apiRequest("/emergency/checkins/?status=active"),
    apiRequest("/emergency/pins/"),
  ]);
  const contactList = contacts.results ?? contacts;
  const checkinList = checkins.results ?? checkins;
  return { contacts: contactList, checkin: checkinList[0] ?? null, hasPins: Boolean(pins.has_pins), log: [] };
}

// ---------------------------------------------------------------- demo "server"

const DEMO_KEY = "safesignal_emergency_demo";

function emptyDemo() {
  return { contacts: [], pins: null, checkin: null, log: [] };
}

function loadDemo() {
  try {
    return { ...emptyDemo(), ...JSON.parse(localStorage.getItem(DEMO_KEY)) };
  } catch {
    return emptyDemo();
  }
}

function saveDemo(data) {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors in demo mode.
  }
}

function newId() {
  return typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
}

async function hashPin(pin) {
  return sha256Hex(`safesignal-demo:${pin}`);
}

function addLog(data, text, kind = "info") {
  data.log = [{ id: newId(), at: new Date().toISOString(), kind, text }, ...data.log].slice(0, 30);
}

function contactAddress(contact) {
  return `${contact.channel} ${contact.destination}`;
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function locationText(checkin) {
  if (!checkin.location) return "";
  const { latitude, longitude } = checkin.location;
  return ` Last known location: https://maps.google.com/?q=${latitude},${longitude}`;
}

/** What the server does on its timer: send the alert after deadline + extra time. */
function processDemoTimers(data) {
  const checkin = data.checkin;
  if (!checkin || checkin.status !== "ACTIVE") return;
  const alertAt = new Date(checkin.scheduled_at).getTime() + checkin.grace_period_minutes * 60000;
  if (Date.now() < alertAt) return;
  const contact = data.contacts.find((item) => item.id === checkin.contact_id);
  checkin.status = "ALERTED";
  checkin.alerted_at = new Date().toISOString();
  if (contact) {
    const note = checkin.message ? ` Their note: "${checkin.message}"` : "";
    addLog(
      data,
      `ALERT → ${contactAddress(contact)}: "SafeSignal safety alert: someone who chose you as their trusted contact did not confirm they were safe by ${formatTime(checkin.scheduled_at)}. Please try to reach them now.${note}${locationText(checkin)}"`,
      "alert"
    );
  }
}

const demo = {
  async getState() {
    const data = loadDemo();
    processDemoTimers(data);
    saveDemo(data);
    return { contacts: data.contacts, checkin: data.checkin, hasPins: Boolean(data.pins), log: data.log };
  },

  async setPins(safePin, duressPin) {
    const data = loadDemo();
    data.pins = { safe: await hashPin(safePin), duress: await hashPin(duressPin) };
    saveDemo(data);
    return {};
  },

  async addContact(contact) {
    const data = loadDemo();
    const created = { id: newId(), status: "PENDING", ...contact };
    data.contacts.push(created);
    addLog(
      data,
      `INVITE → ${contactAddress(created)}: "Someone added you as their trusted contact on SafeSignal. Reply YES to accept. You'll only be messaged if they don't confirm they're safe."`
    );
    saveDemo(data);
    return { contact: created };
  },

  async removeContact(id) {
    const data = loadDemo();
    data.contacts = data.contacts.filter((contact) => contact.id !== id);
    saveDemo(data);
    return {};
  },

  async startCheckin(checkin) {
    const data = loadDemo();
    data.checkin = { id: newId(), status: "ACTIVE", created_at: new Date().toISOString(), ...checkin };
    saveDemo(data);
    return { checkin: data.checkin };
  },

  async extendCheckin(id, minutes) {
    const data = loadDemo();
    if (data.checkin?.id === id && data.checkin.status === "ACTIVE") {
      const base = Math.max(Date.now(), new Date(data.checkin.scheduled_at).getTime());
      data.checkin.scheduled_at = new Date(base + minutes * 60000).toISOString();
    }
    saveDemo(data);
    return { checkin: data.checkin };
  },

  /** action: "confirm" | "cancel". Answers the same way for the safe PIN and the emergency PIN. */
  async finishCheckin(id, pin, action) {
    const data = loadDemo();
    const checkin = data.checkin;
    if (!checkin || checkin.id !== id) return { status: "NONE" };
    const pinHash = await hashPin(pin);
    const isSafe = pinHash === data.pins?.safe;
    const isDuress = pinHash === data.pins?.duress;
    if (!isSafe && !isDuress) {
      const error = new Error("wrong pin");
      error.translationKey = "emergency.active.wrongPin";
      throw error;
    }
    const status = action === "cancel" ? "CANCELLED" : "CONFIRMED";
    if (isDuress) {
      const contact = data.contacts.find((item) => item.id === checkin.contact_id);
      if (contact) {
        addLog(
          data,
          `SILENT EMERGENCY ALERT (emergency PIN used) → ${contactAddress(contact)}: "SafeSignal emergency: someone who trusts you may be in danger and may have been forced to check in. Call them or the police now.${locationText(checkin)}"`,
          "alert"
        );
      }
    }
    data.checkin = null;
    saveDemo(data);
    return { status }; // identical for both PINs
  },

  // ---- demo-only controls (simulate the contact and the server clock)
  async acceptContact(id) {
    const data = loadDemo();
    const contact = data.contacts.find((item) => item.id === id);
    if (contact) {
      contact.status = "ACCEPTED";
      addLog(data, `${contact.name} accepted the invitation.`);
    }
    saveDemo(data);
  },

  async skipTime(target) {
    const data = loadDemo();
    if (data.checkin?.status === "ACTIVE") {
      const shiftMs =
        target === "deadline"
          ? new Date(data.checkin.scheduled_at).getTime() - Date.now() + 1000
          : new Date(data.checkin.scheduled_at).getTime() + data.checkin.grace_period_minutes * 60000 - Date.now() + 1000;
      data.checkin.scheduled_at = new Date(new Date(data.checkin.scheduled_at).getTime() - shiftMs).toISOString();
    }
    saveDemo(data);
  },

  async clearFinished() {
    const data = loadDemo();
    if (data.checkin && data.checkin.status !== "ACTIVE") data.checkin = null;
    saveDemo(data);
  },

  async reset() {
    saveDemo(emptyDemo());
  },
};

export const demoControls = {
  acceptContact: demo.acceptContact,
  skipTime: demo.skipTime,
  reset: demo.reset,
};

// ---------------------------------------------------------------- public functions

export function getEmergencyState() {
  return withDemoFallback(realGetState, demo.getState);
}

export function savePins(safePin, duressPin) {
  return withDemoFallback(
    () => apiRequest("/emergency/pins/", { method: "POST", body: JSON.stringify({ safe_pin: safePin, duress_pin: duressPin }) }),
    () => demo.setPins(safePin, duressPin)
  );
}

export function addContact(contact) {
  return withDemoFallback(
    async () => ({ contact: await apiRequest("/emergency/contacts/", { method: "POST", body: JSON.stringify(contact) }) }),
    () => demo.addContact(contact)
  );
}

export function removeContact(id) {
  return withDemoFallback(
    () => apiRequest(`/emergency/contacts/${id}/`, { method: "DELETE" }).then(() => ({})),
    () => demo.removeContact(id)
  );
}

export function startCheckin(checkin) {
  return withDemoFallback(
    async () => ({ checkin: await apiRequest("/emergency/checkins/", { method: "POST", body: JSON.stringify(checkin) }) }),
    () => demo.startCheckin(checkin)
  );
}

export function extendCheckin(id, minutes) {
  return withDemoFallback(
    async () => ({
      checkin: await apiRequest(`/emergency/checkins/${id}/extend/`, { method: "POST", body: JSON.stringify({ minutes }) }),
    }),
    () => demo.extendCheckin(id, minutes)
  );
}

async function finishReal(id, pin, action) {
  try {
    return await apiRequest(`/emergency/checkins/${id}/${action}/`, { method: "POST", body: JSON.stringify({ pin }) });
  } catch (error) {
    if (error.status === 403) error.translationKey = "emergency.active.wrongPin";
    throw error;
  }
}

export function confirmSafe(id, pin) {
  return withDemoFallback(
    () => finishReal(id, pin, "confirm"),
    () => demo.finishCheckin(id, pin, "confirm")
  );
}

export function cancelCheckin(id, pin) {
  return withDemoFallback(
    () => finishReal(id, pin, "cancel"),
    () => demo.finishCheckin(id, pin, "cancel")
  );
}

/** Clears a finished (alerted) check-in from the screen. The server keeps its own history. */
export async function dismissFinishedCheckin(isDemo, id) {
  if (isDemo) await demo.clearFinished();
  else await apiRequest(`/emergency/checkins/${id}/dismiss/`, { method: "POST" });
}
