import { useField } from "formik";
import type { FormikValues } from "formik";
import { classNames } from "@shared/classNames";
import { RenderBadge } from "@shared/RenderBadge";
import type { TextFieldProps } from "../types";

export default function TextField<T extends FormikValues>(props: TextFieldProps<T>) {
  const { name, label, placeholder, required, disabled, inputType = "text", maxLength, autoComplete, wrapperClassName, labelClassName, className } = props;
  const [field, meta] = useField(name);
  const showError = meta.touched && Boolean(meta.error);

  return (
    <div className={classNames("flex flex-col gap-1", wrapperClassName)}>
      {label && (
        <label htmlFor={name} className={classNames("flex items-center gap-2 text-sm font-medium text-slate-700", labelClassName)}>
          <span>
            {label} {required && <span className="text-red-500">*</span>}
          </span>
          <RenderBadge />
        </label>
      )}
      <input
        {...field}
        id={name}
        type={inputType}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        autoComplete={autoComplete}
        className={classNames(
          "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm",
          "focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30",
          "disabled:cursor-not-allowed disabled:bg-slate-100",
          showError && "border-red-500",
          className,
        )}
      />
      {showError && <span className="text-xs text-red-500">{meta.error}</span>}
    </div>
  );
}
