/**
 * End-to-end encryption for reports sent to organizations.
 *
 * - A staff member's browser creates an RSA-OAEP (2048-bit, SHA-256) key pair.
 *   Only the PUBLIC key is uploaded. The private key stays in that browser (IndexedDB),
 *   with a backup file the organization keeps safe.
 * - When a woman sends a report, her browser encrypts everything (message, contact details,
 *   evidence report) with a new random AES-256-GCM key, and locks that key with the
 *   organization's public key. The server only ever stores the locked package.
 * - Only the organization's browser, with its private key, can open it.
 */

const DB_NAME = "safesignal_partner_keys";
const STORE = "keys";
const RSA = { name: "RSA-OAEP", hash: "SHA-256" };

export function isE2ESupported() {
  return typeof crypto !== "undefined" && Boolean(crypto.subtle) && typeof indexedDB !== "undefined";
}

function toBase64(bytes) {
  const array = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  for (let index = 0; index < array.length; index += 0x8000) {
    binary += String.fromCharCode(...array.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

function fromBase64(text) {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

// ---------------------------------------------------------------- her side: encrypt

/** publicKey: the organization's public key (JWK as a JSON string). Returns the package as a JSON string. */
export async function encryptForOrganization(publicKey, data) {
  const rsaKey = await crypto.subtle.importKey("jwk", JSON.parse(publicKey), RSA, false, ["encrypt"]);
  const aesKey = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plain = new TextEncoder().encode(JSON.stringify(data));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, aesKey, plain);
  const rawKey = await crypto.subtle.exportKey("raw", aesKey);
  const lockedKey = await crypto.subtle.encrypt(RSA, rsaKey, rawKey);
  return JSON.stringify({ v: 1, alg: "RSA-OAEP-256+A256GCM", key: toBase64(lockedKey), iv: toBase64(iv), data: toBase64(cipher) });
}

// ---------------------------------------------------------------- organization side: keys and decrypt

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function storeGet(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE).objectStore(STORE).get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

async function storePut(id, value) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(value, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** Creates the key pair. Returns { publicKey (JSON string to upload), backup (JSON string to save as a file) }. */
export async function createOrganizationKey(organizationId) {
  const pair = await crypto.subtle.generateKey(
    { ...RSA, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) },
    true,
    ["encrypt", "decrypt"]
  );
  const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const privateJwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
  await storePut(organizationId, privateJwk);
  const publicKey = JSON.stringify({ kty: publicJwk.kty, n: publicJwk.n, e: publicJwk.e, alg: publicJwk.alg });
  const backup = JSON.stringify({ type: "safesignal-organization-key", organization_id: organizationId, private_key: privateJwk });
  return { publicKey, backup };
}

export async function hasPrivateKey(organizationId) {
  return Boolean(await storeGet(organizationId));
}

/** Restore a backup file on a new computer. Returns the organization id. */
export async function importKeyBackup(text) {
  const backup = JSON.parse(text);
  if (backup?.type !== "safesignal-organization-key" || !backup.private_key?.d) throw new Error("Not a SafeSignal key backup");
  await storePut(backup.organization_id, backup.private_key);
  return backup.organization_id;
}

/** Opens an encrypted report. Returns the original object { message, contact_method, ..., evidence_html }. */
export async function decryptForOrganization(organizationId, packageText) {
  const privateJwk = await storeGet(organizationId);
  if (!privateJwk) throw new Error("no-key");
  const privateKey = await crypto.subtle.importKey("jwk", privateJwk, RSA, false, ["decrypt"]);
  const box = JSON.parse(packageText);
  const rawKey = await crypto.subtle.decrypt(RSA, privateKey, fromBase64(box.key));
  const aesKey = await crypto.subtle.importKey("raw", rawKey, "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(box.iv) }, aesKey, fromBase64(box.data));
  return JSON.parse(new TextDecoder().decode(plain));
}

export function downloadText(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
