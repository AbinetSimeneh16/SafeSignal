/**
 * Where the backend is. On this computer: VITE_API_BASE_URL (usually http://localhost:8000/api).
 * On a phone opening the dev server by IP (http://192.168.x.x:5173), "localhost" would mean the
 * phone itself, so requests go to "/api" instead and the dev server passes them to Django.
 */
function resolveApiBase() {
  const configured = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";
  const pointsToThisComputer = /\/\/(localhost|127\.0\.0\.1)[:/]/.test(configured);
  const host = typeof window !== "undefined" ? window.location.hostname : "localhost";
  const openedElsewhere = host && host !== "localhost" && host !== "127.0.0.1";
  return pointsToThisComputer && openedElsewhere && import.meta.env.DEV ? "/api" : configured;
}

const API_BASE_URL = resolveApiBase();

/** Full address of an API endpoint, for the few calls that don't send JSON (e.g. the USSD simulator). */
export function apiUrl(endpoint) {
  return `${API_BASE_URL}${endpoint}`;
}

const DEVICE_KEY = "safesignal_device_id";

/**
 * A random, anonymous ID for this browser, so SafeSignal works without an account.
 * It contains nothing about the person. "Delete all my data" removes it.
 */
function getDeviceId() {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

/**
 * Shared fetch wrapper that attaches the JWT access token when present,
 * and the anonymous device ID otherwise.
 */
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("access_token");
  const deviceId = token ? null : getDeviceId();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(deviceId ? { "X-SafeSignal-Device": deviceId } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const error = new Error(errorBody.detail || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = errorBody;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}
