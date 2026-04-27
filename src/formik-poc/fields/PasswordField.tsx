import { useState } from "react";
import { useField } from "formik";
import type { FormikValues } from "formik";
import { classNames } from "@shared/classNames";
import type { PasswordFieldProps } from "../types";

export default function PasswordField<T extends FormikValues>(props: PasswordFieldProps<T>) {
  const { name, label, placeholder, required, disabled, autoComplete, wrapperClassName, labelClassName, className } = props;
  const [field, meta] = useField(name);
  const [revealed, setRevealed] = useState(false);
  const showError = meta.touched && Boolean(meta.error);

  return (
    <div className={classNames("flex flex-col gap-1", wrapperClassName)}>
      {label && (
        <label htmlFor={name} className={classNames("text-sm font-medium text-slate-700", labelClassName)}>
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          {...field}
          id={name}
          type={revealed ? "text" : "password"}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          className={classNames(
            "w-full rounded-md border border-slate-300 bg-white px-3 py-2 pr-16 text-sm",
            "focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30",
            "disabled:cursor-not-allowed disabled:bg-slate-100",
            showError && "border-red-500",
            className,
          )}
        />
        <button
          type="button"
          onClick={() => setRevealed((v) => !v)}
          className="absolute inset-y-0 right-2 my-1 px-2 text-xs text-slate-500 hover:text-slate-700"
        >
          {revealed ? "Hide" : "Show"}
        </button>
      </div>
      {showError && <span className="text-xs text-red-500">{meta.error}</span>}
    </div>
  );
}
