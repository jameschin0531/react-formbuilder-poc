/**
 * Mock backend for the async-validation demo.
 *
 * Two "endpoints":
 *   - checkUsernameAvailable(username) → 600ms latency
 *   - validatePromoCode(code)         → 600ms latency
 *
 * Plus an in-memory call log so the UI can show what actually hit the
 * "server" (proves debounce + cache work — most keystrokes never call).
 */

const TAKEN_USERNAMES = new Set(["admin", "alice", "bob", "jameschin"]);
const VALID_PROMO_CODES = new Set(["WELCOME10", "GAMEON", "BONUS50"]);
const NETWORK_LATENCY_MS = 600;

export interface ApiLogEntry {
  ts: number;
  endpoint: "checkUsername" | "checkPromoCode";
  value: string;
  result: "available" | "taken" | "valid" | "invalid" | "aborted";
}

const log: ApiLogEntry[] = [];
const subs = new Set<() => void>();

function notify(): void {
  subs.forEach((cb) => cb());
}

export function subscribeApiLog(cb: () => void): () => void {
  subs.add(cb);
  return () => {
    subs.delete(cb);
  };
}

export function getApiLog(): readonly ApiLogEntry[] {
  return log;
}

export function clearApiLog(): void {
  log.length = 0;
  notify();
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("aborted", "AbortError"));
    });
  });
}

export async function checkUsernameAvailable(username: string, signal?: AbortSignal): Promise<boolean> {
  try {
    await delay(NETWORK_LATENCY_MS, signal);
    const available = !TAKEN_USERNAMES.has(username.toLowerCase());
    log.push({ ts: Date.now(), endpoint: "checkUsername", value: username, result: available ? "available" : "taken" });
    notify();
    return available;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      log.push({ ts: Date.now(), endpoint: "checkUsername", value: username, result: "aborted" });
      notify();
    }
    throw err;
  }
}

export async function validatePromoCode(code: string, signal?: AbortSignal): Promise<boolean> {
  try {
    await delay(NETWORK_LATENCY_MS, signal);
    const ok = VALID_PROMO_CODES.has(code.toUpperCase());
    log.push({ ts: Date.now(), endpoint: "checkPromoCode", value: code, result: ok ? "valid" : "invalid" });
    notify();
    return ok;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      log.push({ ts: Date.now(), endpoint: "checkPromoCode", value: code, result: "aborted" });
      notify();
    }
    throw err;
  }
}

/**
 * Wrap a remote check so that:
 *   - identical values short-circuit through an in-memory cache
 *   - rapid sequential calls debounce by `debounceMs` (default 400ms)
 *   - in-flight calls are aborted when superseded by a newer one
 *
 * Returns a validate function that resolves to:
 *   - boolean: true=valid, false=invalid
 *   - "stale": the call was aborted (caller should treat as "no result")
 */
export type AsyncValidatorResult = boolean | "stale";

export function createAsyncValidator(
  fetcher: (value: string, signal?: AbortSignal) => Promise<boolean>,
  debounceMs = 400,
): (value: string) => Promise<AsyncValidatorResult> {
  const cache = new Map<string, boolean>();
  let currentAbort: AbortController | null = null;

  return async (value: string) => {
    if (cache.has(value)) return cache.get(value)!;

    if (currentAbort) currentAbort.abort();
    const controller = new AbortController();
    currentAbort = controller;

    try {
      await delay(debounceMs, controller.signal);
      const result = await fetcher(value, controller.signal);
      cache.set(value, result);
      return result;
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return "stale";
      }
      throw err;
    } finally {
      if (currentAbort === controller) currentAbort = null;
    }
  };
}
