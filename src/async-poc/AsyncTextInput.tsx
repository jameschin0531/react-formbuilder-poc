import type { ChangeEvent, FocusEvent, Ref } from "react";
import { classNames } from "@shared/classNames";

interface AsyncTextInputProps {
  name: string;
  label: string;
  hint?: string;
  placeholder?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: FocusEvent<HTMLInputElement>) => void;
  inputRef?: Ref<HTMLInputElement>;
  error?: string;
  isValidating?: boolean;
  isValid?: boolean; // shows green check when validation passed
}

/**
 * Text input that visualises async validation state:
 *   - spinner while validating
 *   - red border + message on error
 *   - green check on success (after async validation passed)
 */
export function AsyncTextInput(props: AsyncTextInputProps) {
  const { name, label, hint, placeholder, value, onChange, onBlur, inputRef, error, isValidating, isValid } = props;
  const showError = Boolean(error) && !isValidating;
  const showCheck = isValid && !error && !isValidating;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          id={name}
          name={name}
          type="text"
          autoComplete="off"
          value={value ?? ""}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          className={classNames(
            "w-full rounded-md border border-slate-300 bg-white px-3 py-2 pr-10 text-sm",
            "focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30",
            showError && "border-red-500",
            showCheck && "border-emerald-500",
          )}
        />
        <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
          {isValidating && <Spinner />}
          {showCheck && <CheckIcon />}
          {showError && <CrossIcon />}
        </span>
      </div>
      {hint && !showError && <span className="text-xs text-slate-500">{hint}</span>}
      {showError && <span className="text-xs text-red-500">{error}</span>}
      {showCheck && <span className="text-xs text-emerald-600">Looks good!</span>}
    </div>
  );
}

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin text-slate-500" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25" />
      <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="h-4 w-4 text-emerald-500" viewBox="0 0 24 24" fill="none">
      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CrossIcon() {
  return (
    <svg className="h-4 w-4 text-red-500" viewBox="0 0 24 24" fill="none">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
