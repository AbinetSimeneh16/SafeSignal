/**
 * Encrypted evidence vault (on this device only).
 *
 * - Items (screenshots, notes, links) are encrypted with AES-GCM 256.
 * - The key is derived from the user's PIN with PBKDF2 (SHA-256, 250,000 rounds)
 *   and only kept in memory while the vault is open. It is never stored.
 * - Data lives in IndexedDB ("safesignal_vault"). "Delete all my data" removes it.
 * - A forgotten PIN can't be recovered: that's what keeps the evidence private.
 */

const DB_NAME = "safesignal_vault";
const DB_VERSION = 1;
const ITERATIONS = 250000;
const CHECK_TEXT = "safesignal-vault-ok";

let currentKey = null;

export function isSupported() {
  return typeof indexedDB !== "undefined" && typeof crypto !== "undefined" && Boolean(crypto.subtle);
}

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
      if (!db.objectStoreNames.contains("items")) db.createObjectStore("items", { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run(storeName, mode, action) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);
    const request = action(store);
    transaction.oncomplete = () => {
      db.close();
      resolve(request?.result);
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

function toBase64(bytes) {
  // In chunks: spreading a large image into fromCharCode would overflow the call stack.
  const array = new Uint8Array(bytes);
  let binary = "";
  for (let start = 0; start < array.length; start += 0x8000) {
    binary += String.fromCharCode(...array.subarray(start, start + 0x8000));
  }
  return btoa(binary);
}
const fromBase64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

async function deriveKey(pin, salt) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encrypt(key, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(value)));
  return { iv: toBase64(iv), data: toBase64(data) };
}

async function decrypt(key, { iv, data }) {
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(iv) }, key, fromBase64(data));
  return JSON.parse(new TextDecoder().decode(plain));
}

export async function hasVault() {
  const meta = await run("meta", "readonly", (store) => store.get("meta"));
  return Boolean(meta);
}

export function isUnlocked() {
  return currentKey !== null;
}

export async function createVault(pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(pin, salt);
  const check = await encrypt(key, CHECK_TEXT);
  await run("meta", "readwrite", (store) => store.put({ salt: toBase64(salt), check }, "meta"));
  currentKey = key;
}

/** Returns true when the PIN is right (and opens the vault). */
export async function unlockVault(pin) {
  const meta = await run("meta", "readonly", (store) => store.get("meta"));
  if (!meta) return false;
  const key = await deriveKey(pin, fromBase64(meta.salt));
  try {
    if ((await decrypt(key, meta.check)) !== CHECK_TEXT) return false;
  } catch {
    return false; // wrong PIN → decryption fails
  }
  currentKey = key;
  return true;
}

export function lockVault() {
  currentKey = null;
}

/** item = { type: "image" | "note", title, note, link, image (data URL) } */
export async function addItem(item) {
  if (!currentKey) throw new Error("Vault is locked");
  const id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : String(Date.now());
  const record = { id, created_at: new Date().toISOString(), ...item };
  const sealed = await encrypt(currentKey, record);
  await run("items", "readwrite", (store) => store.put({ id, ...sealed }));
  return record;
}

export async function listItems() {
  if (!currentKey) return [];
  const sealed = (await run("items", "readonly", (store) => store.getAll())) || [];
  const items = [];
  for (const record of sealed) {
    try {
      items.push(await decrypt(currentKey, record));
    } catch {
      // skip unreadable items
    }
  }
  return items.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function deleteItem(id) {
  await run("items", "readwrite", (store) => store.delete(id));
}

/** Removes the whole vault from this device. */
export function wipeVault() {
  currentKey = null;
  return new Promise((resolve) => {
    if (typeof indexedDB === "undefined") return resolve();
    const request = indexedDB.deleteDatabase(DB_NAME);
    request.onsuccess = request.onerror = request.onblocked = () => resolve();
  });
}

/** Shrinks a photo/screenshot to at most 1600px and JPEG, so the vault stays small. */
export function imageFileToDataUrl(file, maxSize = 1600) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Not an image"));
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
