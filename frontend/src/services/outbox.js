/**
 * Offline outbox: things the user creates without internet (for now, incident reports)
 * are kept on this device and sent automatically when the connection comes back.
 * "Delete all my data" removes the outbox too (its key starts with "safesignal").
 */
const KEY = "safesignal_outbox";
const EVENT = "safesignal-outbox-changed";
const senders = {};
let flushing = false;

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

function write(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Storage full or blocked: nothing else we can do offline.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function isOffline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

export function queueItem(kind, payload) {
  const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  const item = { id, kind, payload, queued_at: new Date().toISOString() };
  write([...read(), item]);
  return item;
}

export function pendingItems(kind) {
  return read().filter((item) => !kind || item.kind === kind);
}

export function removeQueued(id) {
  write(read().filter((item) => item.id !== id));
}

/** Each feature registers how to send its items: registerSender("incident", (payload) => promise). */
export function registerSender(kind, send) {
  senders[kind] = send;
}

export async function flushOutbox() {
  if (flushing || isOffline()) return;
  flushing = true;
  try {
    for (const item of read()) {
      const send = senders[item.kind];
      if (!send) continue;
      try {
        await send(item.payload);
        removeQueued(item.id);
      } catch {
        break; // Try again on the next "online" event.
      }
    }
  } finally {
    flushing = false;
  }
}

export function onOutboxChange(callback) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

export function startOutboxSync() {
  window.addEventListener("online", () => flushOutbox());
  flushOutbox();
}
