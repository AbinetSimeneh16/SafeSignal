const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

/**
 * Shared fetch wrapper that attaches the JWT access token when present.
 */
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("access_token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
