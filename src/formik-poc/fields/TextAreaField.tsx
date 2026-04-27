import { useField } from "formik";
import type { FormikValues } from "formik";
import { classNames } from "@shared/classNames";
import type { TextAreaFieldProps } from "../types";

export default function TextAreaField<T extends FormikValues>(props: TextAreaFieldProps<T>) {
  const { name, label, placeholder, required, disabled, rows = 3, maxLength, wrapperClassName, labelClassName, className } = props;
  const [field, meta] = useField(name);
  const showError = meta.touched && Boolean(meta.error);

  return (
    <div className={classNames("flex flex-col gap-1", wrapperClassName)}>
      {label && (
        <label htmlFor={name} className={classNames("text-sm font-medium text-slate-700", labelClassName)}>
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <textarea
        {...field}
        id={name}
        rows={rows}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        className={classNames(
          "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm",
          "focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30",
          "disabled:cursor-not-allowed disabled:bg-slate-100",
          showError && "border-red-500",
          className,
        )}
      />
      {maxLength && (
        <span className="text-right text-xs text-slate-400">
          {String(field.value ?? "").length}/{maxLength}
        </span>
      )}
      {showError && <span className="text-xs text-red-500">{meta.error}</span>}
    </div>
  );
}
