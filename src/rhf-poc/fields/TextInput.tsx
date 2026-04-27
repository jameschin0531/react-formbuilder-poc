import type { ChangeEvent, FocusEvent, Ref } from "react";
import type { FieldError } from "react-hook-form";
import { classNames } from "@shared/classNames";
import { RenderBadge } from "@shared/RenderBadge";

interface TextInputProps {
  name: string;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  inputType?: "text" | "email" | "password";
  autoComplete?: string;
  maxLength?: number;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur: (e: FocusEvent<HTMLInputElement>) => void;
  inputRef?: Ref<HTMLInputElement>;
  error?: FieldError;
  errorsList?: FieldError[];
  extraErrorMsgs?: string[];
}

export default function TextInput(props: TextInputProps) {
  const { name, label, placeholder, required, disabled, inputType = "text", autoComplete, maxLength, value, onChange, onBlur, inputRef, error, errorsList, extraErrorMsgs } = props;
  const hasError = Boolean(error || errorsList?.length);

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={name} className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <span>
            {label} {required && <span className="text-red-500">*</span>}
          </span>
          <RenderBadge />
        </label>
      )}
      <input
        ref={inputRef}
        id={name}
        name={name}
        type={inputType}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete={autoComplete}
        maxLength={maxLength}
        value={value ?? ""}
        onChange={onChange}
        onBlur={onBlur}
        className={classNames(
          "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm",
          "focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30",
          "disabled:cursor-not-allowed disabled:bg-slate-100",
          hasError && "border-red-500",
        )}
      />
      <ErrorList error={error} errorsList={errorsList} extraErrorMsgs={extraErrorMsgs} />
    </div>
  );
}

function ErrorList({ error, errorsList, extraErrorMsgs }: { error?: FieldError; errorsList?: FieldError[]; extraErrorMsgs?: string[] }) {
  const messages: string[] = [];
  if (error?.message) messages.push(error.message);
  if (errorsList) errorsList.forEach((e) => e.message && messages.push(e.message));
  if (extraErrorMsgs) messages.push(...extraErrorMsgs);
  if (messages.length === 0) return null;

  return (
    <ul className="text-xs text-red-500">
      {messages.map((m, i) => (
        <li key={i}>{m}</li>
      ))}
    </ul>
  );
}
