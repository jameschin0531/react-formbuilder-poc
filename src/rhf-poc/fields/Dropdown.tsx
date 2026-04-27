import type { FieldError } from "react-hook-form";
import { classNames } from "@shared/classNames";
import type { SelectOption } from "../types";

interface DropdownProps {
  name: string;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  options: SelectOption[];
  selected: string | undefined;
  onChange: (value: string) => void;
  error?: FieldError;
  errorsList?: FieldError[];
  extraErrorMsgs?: string[];
}

export default function Dropdown(props: DropdownProps) {
  const { name, label, placeholder, required, disabled, options, selected, onChange, error, errorsList, extraErrorMsgs } = props;
  const hasError = Boolean(error || errorsList?.length);

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={name} className="text-sm font-medium text-slate-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <select
        id={name}
        name={name}
        value={selected ?? ""}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={classNames(
          "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm",
          "focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30",
          "disabled:cursor-not-allowed disabled:bg-slate-100",
          hasError && "border-red-500",
        )}
      >
        <option value="">{placeholder ?? "-- Select --"}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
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
