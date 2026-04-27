import { useField } from "formik";
import type { FormikValues } from "formik";
import { classNames } from "@shared/classNames";
import type { CheckboxFieldProps } from "../types";

export default function CheckboxField<T extends FormikValues>(props: CheckboxFieldProps<T>) {
  const { name, label, checkboxLabel, required, disabled, wrapperClassName, labelClassName, className } = props;
  const [field, meta, helpers] = useField({ name, type: "checkbox" });
  const showError = meta.touched && Boolean(meta.error);

  return (
    <div className={classNames("flex flex-col gap-1", wrapperClassName)}>
      {label && (
        <span className={classNames("text-sm font-medium text-slate-700", labelClassName)}>
          {label} {required && <span className="text-red-500">*</span>}
        </span>
      )}
      <label className="flex items-start gap-2 text-sm text-slate-700">
        <input
          {...field}
          type="checkbox"
          disabled={disabled}
          checked={Boolean(field.value)}
          onChange={(e) => helpers.setValue(e.currentTarget.checked)}
          className={classNames(
            "mt-0.5 h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500",
            className,
          )}
        />
        <span>{checkboxLabel}</span>
      </label>
      {showError && <span className="text-xs text-red-500">{meta.error}</span>}
    </div>
  );
}
