import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Compose Tailwind class strings.
 * Mirrors the `clsx + tailwind-merge` utility used in both source projects:
 *  - white-label-demo: @white-label-demo/utilities/classNames
 *  - 4D-Lotto-Apps:    @utils/classNames
 */
export function classNames(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
