/**
 * AI features that go through the SafeSignal backend:
 * - approved community code words (merged into the on-device checker)
 * - "Deeper AI check" with Claude or ChatGPT (only after the user agrees)
 * - code-word suggestions
 * - the safety assistant chat
 *
 * The AI key lives on the backend only. If the backend or AI isn't set up,
 * these features say so and everything else keeps working.
 */
import { apiRequest } from "../../services/api";
import { withDemoFallback } from "../../services/demoFallback";
import { setExtraTerms } from "../accountWatch/analyzer";

let statusPromise = null;

/** { ai_available, provider } — cached for the visit. */
export function getAIStatus() {
  if (!statusPromise) {
    statusPromise = withDemoFallback(
      () => apiRequest("/moderation/status/"),
      async () => ({ ai_available: false, provider: null })
    ).catch(() => ({ ai_available: false, provider: null }));
  }
  return statusPromise;
}

let termsLoaded = false;

/** Load community-approved code words once, so the on-device checker catches them too. */
export async function loadApprovedTerms() {
  if (termsLoaded) return;
  termsLoaded = true;
  try {
    const { terms } = await withDemoFallback(() => apiRequest("/moderation/terms/"), async () => ({ terms: [] }));
    setExtraTerms(terms || []);
  } catch {
    termsLoaded = false;
  }
}

/** Deeper check with Claude/ChatGPT. Throws with .status 503 when AI isn't available. */
export function deeperCheck(message, language) {
  return apiRequest("/moderation/ai-check/", { method: "POST", body: JSON.stringify({ message, language }) });
}

const DEMO_SUGGESTIONS_KEY = "safesignal_demo_code_words";

export function suggestCodeWord(suggestion) {
  return withDemoFallback(
    () => apiRequest("/moderation/terms/suggest/", { method: "POST", body: JSON.stringify(suggestion) }),
    async () => {
      try {
        const saved = JSON.parse(localStorage.getItem(DEMO_SUGGESTIONS_KEY)) || [];
        localStorage.setItem(DEMO_SUGGESTIONS_KEY, JSON.stringify([...saved, suggestion].slice(-50)));
      } catch {
        // ignore
      }
      return { received: true };
    }
  );
}

/** messages: [{role: "user"|"assistant", content}] → { reply, tools } */
export function assistantChat(messages, language) {
  return apiRequest("/assistant/chat/", { method: "POST", body: JSON.stringify({ messages, language }) });
}
