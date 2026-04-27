import type { ChangeEvent, FocusEvent, Ref } from "react";
import type { FieldError } from "react-hook-form";
import { classNames } from "@shared/classNames";

interface TextAreaInputProps {
  name: string;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  rows?: number;
  maxLength?: number;
  value: string;
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onBlur: (e: FocusEvent<HTMLTextAreaElement>) => void;
  inputRef?: Ref<HTMLTextAreaElement>;
  error?: FieldError;
  errorsList?: FieldError[];
  extraErrorMsgs?: string[];
}

export default function TextAreaInput(props: TextAreaInputProps) {
  const { name, label, placeholder, required, disabled, rows = 3, maxLength, value, onChange, onBlur, inputRef, error, errorsList, extraErrorMsgs } = props;
  const hasError = Boolean(error || errorsList?.length);

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={name} className="text-sm font-medium text-slate-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <textarea
        ref={inputRef}
        id={name}
        name={name}
        rows={rows}
        placeholder={placeholder}
        disabled={disabled}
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
      {maxLength && (
        <span className="text-right text-xs text-slate-400">
          {String(value ?? "").length}/{maxLength}
        </span>
      )}
      {(error?.message || errorsList?.length || extraErrorMsgs?.length) && (
        <ul className="text-xs text-red-500">
          {error?.message && <li>{error.message}</li>}
          {errorsList?.map((e, i) => e.message && <li key={`ls-${i}`}>{e.message}</li>)}
          {extraErrorMsgs?.map((m, i) => <li key={`ex-${i}`}>{m}</li>)}
        </ul>
      )}
    </div>
  );
}
