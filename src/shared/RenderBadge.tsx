import { useRef } from "react";
import { classNames } from "./classNames";

interface RenderBadgeProps {
  /** Optional label prefix shown before the count (default "r"). */
  label?: string;
  className?: string;
}

/**
 * Tiny inline badge that displays the number of times its host component
 * has rendered. Place inside individual field components to surface
 * per-field re-render behavior at a glance.
 *
 * Note on counts in dev:
 *   React.StrictMode double-invokes every render in development. So a single
 *   real render shows up as +2 in the badge. The comparison between fields
 *   still holds — only the *deltas* matter.
 */
export function RenderBadge({ label = "r", className }: RenderBadgeProps) {
  const ref = useRef(0);
  ref.current += 1;

  return (
    <span
      title="Number of times this field component has rendered (StrictMode doubles in dev)"
      className={classNames(
        "inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-800",
        className,
      )}
    >
      {label}:{ref.current}
    </span>
  );
}
