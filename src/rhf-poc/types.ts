import type { FieldErrors, FieldValues, Path, UseFormReturn } from "react-hook-form";
import type * as yup from "yup";

/**
 * Mirrors:
 *   4D-Lotto-Apps/src/app/components/Form/FormComponent/type.ts
 *
 * Subset of the production discriminated union — only the field types needed
 * for the registration POC: text, select, textarea, checkbox, custom.
 *
 * Field name is typed as `Path<T>` so TypeScript catches typos against the
 * value type — the major DX advantage over the Formik version.
 */

export interface SelectOption {
  label: string;
  value: string;
}

interface CommonFieldProps<T extends FieldValues> {
  name: Path<T>;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  fieldClassName?: string;
  errormsgs?: string[];
  visibility?: boolean | ((values: T) => boolean);
}

export interface TextFieldProps<T extends FieldValues> extends CommonFieldProps<T> {
  type: "text";
  inputType?: "text" | "email" | "password";
  autoComplete?: string;
  maxLength?: number;
}

export interface SelectFieldProps<T extends FieldValues> extends CommonFieldProps<T> {
  type: "select";
  options: SelectOption[];
}

export interface TextAreaFieldProps<T extends FieldValues> extends CommonFieldProps<T> {
  type: "textarea";
  rows?: number;
  maxLength?: number;
}

export interface CheckboxFieldProps<T extends FieldValues> extends CommonFieldProps<T> {
  type: "checkbox";
  checkboxLabel?: string;
}

export interface CustomFieldProps<T extends FieldValues> extends CommonFieldProps<T> {
  type: "custom";
  render?: (values: T, methods: UseFormReturn<T>) => React.ReactNode;
}

export type FormBuilderField<T extends FieldValues> =
  | TextFieldProps<T>
  | SelectFieldProps<T>
  | TextAreaFieldProps<T>
  | CheckboxFieldProps<T>
  | CustomFieldProps<T>;

export type StandardAction<T extends FieldValues> = {
  type: "submit" | "reset" | "button";
  label: string;
  disabled?: boolean | ((values: T, errors: FieldErrors<T>) => boolean);
  className?: string;
  onClick?: () => void;
};

export type CustomAction<T extends FieldValues> = {
  type: "custom";
  render: (values: T, errors: FieldErrors<T>) => React.ReactNode;
  key?: string | number;
  className?: string;
};

export type Action<T extends FieldValues> = StandardAction<T> | CustomAction<T>;

export type FormValueRef<T extends FieldValues = FieldValues> = {
  values: T;
  methods: UseFormReturn<T>;
} | null;

export interface FormBuilderProps<T extends FieldValues = FieldValues> {
  fields: FormBuilderField<T>[];
  actions?: Action<T>[];
  defaultValues?: T;
  validationSchema?: yup.ObjectSchema<T>;
  onSubmit: (data: T) => void;
  className?: string;
  actionClassName?: string;
  wrapperClassName?: string;
  enableReinitialize?: boolean;
  formValueRef?: React.MutableRefObject<FormValueRef<T> | null>;
  onValueChange?: (values: T, key: keyof T, allValues: T) => void;
  contentBetween?: (form: UseFormReturn<T>, values: T) => React.ReactNode;
}
