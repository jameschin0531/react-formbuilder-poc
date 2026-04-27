import { classNames } from "@shared/classNames";

interface CheckboxInputProps {
  name: string;
  label?: string;
  checkboxLabel?: string;
  required?: boolean;
  disabled?: boolean;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export default function CheckboxInput(props: CheckboxInputProps) {
  const { name, label, checkboxLabel, required, disabled, checked, onChange } = props;
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <span className="text-sm font-medium text-slate-700">
          {label} {required && <span className="text-red-500">*</span>}
        </span>
      )}
      <label className="flex items-start gap-2 text-sm text-slate-700">
        <input
          id={name}
          name={name}
          type="checkbox"
          disabled={disabled}
          checked={Boolean(checked)}
          onChange={(e) => onChange(e.currentTarget.checked)}
          className={classNames("mt-0.5 h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500")}
        />
        <span>{checkboxLabel}</span>
      </label>
    </div>
  );
}
