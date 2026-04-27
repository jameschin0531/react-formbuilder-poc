import { useRef } from "react";

/**
 * Counts how many times the calling component has rendered.
 * Updated synchronously inside the render function on purpose — we WANT
 * to see every re-render, including the StrictMode double-invocation in dev.
 *
 * Returns a getter so callers can stash a single integer and inspect it.
 */
export function useRenderCount(): number {
  const ref = useRef(0);
  ref.current += 1;
  return ref.current;
}
