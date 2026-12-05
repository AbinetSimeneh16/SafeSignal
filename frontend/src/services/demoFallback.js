/**
 * Shared demo-data fallback for module APIs.
 *
 * If a backend endpoint isn't ready (server offline, 404, 405 or 501), the
 * module answers from its demo data and the result gets `demo: true`, so pages
 * keep working during development and on stage. VITE_USE_MOCKS=true forces demo data.
 */
export const FORCE_MOCKS = import.meta.env.VITE_USE_MOCKS === "true";

export function shouldUseDemo(error) {
  return error.status === undefined || [404, 405, 501].includes(error.status);
}

export async function withDemoFallback(realCall, demoCall) {
  if (FORCE_MOCKS) return { ...(await demoCall()), demo: true };
  try {
    return { ...(await realCall()), demo: false };
  } catch (error) {
    if (shouldUseDemo(error)) return { ...(await demoCall()), demo: true };
    throw error;
  }
}
