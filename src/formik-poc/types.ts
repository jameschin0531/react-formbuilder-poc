import type { FormikProps, FormikValues } from "formik";
import type * as yup from "yup";

/**
 * Mirrors:
 *   white-label-demo/apps/affiliate-cms/src/vendor/components/form-builder/type.ts
 *
 * Subset of the production discriminated union — only the field types needed
 * for the registration POC: text, password, select, textarea, custom.
 */

export interface SelectOption {
  label: string;
  value: string;
}

interface CommonFieldProps<T extends FormikValues> {
  name: Extract<keyof T, string>;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  labelClassName?: string;
  wrapperClassName?: string;
  visibility?: boolean | ((values: T) => boolean);
}

export interface TextFieldProps<T extends FormikValues> extends CommonFieldProps<T> {
  type: "text";
  inputType?: "text" | "email";
  maxLength?: number;
  autoComplete?: string;
}

export interface PasswordFieldProps<T extends FormikValues> extends CommonFieldProps<T> {
  type: "password";
  autoComplete?: string;
}

export interface SelectFieldProps<T extends FormikValues> extends CommonFieldProps<T> {
  type: "select";
  options: SelectOption[];
}

export interface TextAreaFieldProps<T extends FormikValues> extends CommonFieldProps<T> {
  type: "textarea";
  rows?: number;
  maxLength?: number;
}

export interface CheckboxFieldProps<T extends FormikValues> extends CommonFieldProps<T> {
  type: "checkbox";
  checkboxLabel?: string;
}

export interface CustomFieldProps<T extends FormikValues> extends CommonFieldProps<T> {
  type: "custom";
  render: (values: T) => React.ReactNode;
}

export type FormBuilderField<T extends FormikValues> =
  | TextFieldProps<T>
  | PasswordFieldProps<T>
  | SelectFieldProps<T>
  | TextAreaFieldProps<T>
  | CheckboxFieldProps<T>
  | CustomFieldProps<T>;

export type FormBuilderAction =
  | { type: "submit"; label?: string; className?: string }
  | { type: "reset"; label?: string; className?: string };

export interface FormBuilderProps<T extends FormikValues = FormikValues> {
  initialValues: T;
  validationSchema?: yup.ObjectSchema<T>;
  onSubmit?: (values: T) => void | Promise<void>;
  fields: FormBuilderField<T>[];
  actions?: FormBuilderAction[];
  className?: string;
  actionClassName?: string;
  enableReinitialize?: boolean;
  onValuesChange?: (values: T) => void;
  formikRef?: React.Ref<FormikProps<T>>;
  children?: React.ReactNode;
}
