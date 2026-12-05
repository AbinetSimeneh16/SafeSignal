/**
 * Sign in / sign up / delete account.
 * Uses the JWT endpoints from docs/api-contract.md. When the backend isn't
 * reachable, a local demo account is used so the flow can still be shown.
 */
import { apiRequest } from "../../services/api";
import { withDemoFallback } from "../../services/demoFallback";

const DEMO_USER_KEY = "safesignal_demo_user";

function storeTokens({ access, refresh }) {
  localStorage.setItem("access_token", access);
  if (refresh) localStorage.setItem("refresh_token", refresh);
}

function readDemoUser() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_USER_KEY));
  } catch {
    return null;
  }
}

export function getCurrentUser() {
  // A demo sign-in (made while the server was unreachable) stays signed in after a refresh.
  const demoUser = readDemoUser();
  if (demoUser && !localStorage.getItem("access_token")) return Promise.resolve({ user: demoUser, demo: true });
  return withDemoFallback(
    async () => {
      if (!localStorage.getItem("access_token")) return { user: null };
      try {
        return { user: await apiRequest("/auth/me/") };
      } catch (error) {
        if (error.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          return { user: null };
        }
        throw error;
      }
    },
    async () => ({ user: readDemoUser() })
  );
}

export function signIn(username, password) {
  return withDemoFallback(
    async () => {
      storeTokens(await apiRequest("/auth/token/", { method: "POST", body: JSON.stringify({ username, password }) }));
      localStorage.removeItem(DEMO_USER_KEY);
      return { user: await apiRequest("/auth/me/") };
    },
    async () => {
      const user = { username, demo: true };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
      return { user };
    }
  );
}

export function signUp({ username, email, password, preferred_language }) {
  return withDemoFallback(
    async () => {
      await apiRequest("/auth/register/", {
        method: "POST",
        body: JSON.stringify({ username, email, password, preferred_language }),
      });
      storeTokens(await apiRequest("/auth/token/", { method: "POST", body: JSON.stringify({ username, password }) }));
      return { user: await apiRequest("/auth/me/") };
    },
    async () => {
      const user = { username, email, demo: true };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
      return { user };
    }
  );
}

export function signOut() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem(DEMO_USER_KEY);
}

/** Permanently deletes the account and everything stored on the server for it. */
export function deleteAccountOnServer() {
  return withDemoFallback(
    async () => {
      if (localStorage.getItem("access_token")) await apiRequest("/auth/me/", { method: "DELETE" });
      else await apiRequest("/auth/device-data/", { method: "DELETE" }); // data saved without an account
      return {};
    },
    async () => ({})
  );
}
