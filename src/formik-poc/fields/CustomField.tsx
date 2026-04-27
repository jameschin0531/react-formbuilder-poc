import { useFormikContext } from "formik";
import type { FormikValues } from "formik";
import type { CustomFieldProps } from "../types";

export default function CustomField<T extends FormikValues>({ render }: CustomFieldProps<T>) {
  const { values } = useFormikContext<T>();
  return <>{render(values)}</>;
}
