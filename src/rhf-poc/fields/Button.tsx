import type { ButtonHTMLAttributes, PropsWithChildren } from "react";
import { classNames } from "@shared/classNames";

type Mode = "primary" | "secondary" | "error";
type Size = "sm" | "md" | "lg";

type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    mode?: Mode;
    size?: Size;
  }
>;

const MODE_CLASS: Record<Mode, string> = {
  primary: "bg-primary-500 text-white hover:bg-primary-600",
  secondary: "bg-slate-200 text-slate-700 hover:bg-slate-300",
  error: "bg-red-500 text-white hover:bg-red-600",
};

const SIZE_CLASS: Record<Size, string> = {
  sm: "px-3 py-1 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-base",
};

export default function Button({ mode = "primary", size = "md", className, children, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={classNames(
        "rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        MODE_CLASS[mode],
        SIZE_CLASS[size],
        className,
      )}
    >
      {children}
    </button>
  );
}
