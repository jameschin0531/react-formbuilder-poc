import { useEffect } from "react";
import { Formik, Form, useFormikContext, type FormikValues } from "formik";
import { classNames } from "@shared/classNames";
import type { FormBuilderProps } from "./types";
import TextField from "./fields/TextField";
import PasswordField from "./fields/PasswordField";
import SelectField from "./fields/SelectField";
import TextAreaField from "./fields/TextAreaField";
import CheckboxField from "./fields/CheckboxField";
import CustomField from "./fields/CustomField";

/**
 * Mirrors:
 *   white-label-demo/apps/affiliate-cms/src/vendor/components/form-builder/FormBuilder.tsx
 *
 * Key behaviors preserved verbatim:
 *  - <Formik> wraps a debounced FormValuesWatcher subcomponent
 *  - if-else chain for field-type dispatch
 *  - Inline action button rendering with hardcoded styles
 *  - innerRef passes through as `formikRef`
 */

const _noop = (): void => {};

interface FormValuesWatcherProps<T extends FormikValues> {
  onValuesChange?: (values: T) => void;
}

function FormValuesWatcher<T extends FormikValues = FormikValues>({ onValuesChange }: FormValuesWatcherProps<T>) {
  const { values } = useFormikContext<T>();

  useEffect(() => {
    if (!onValuesChange) return;

    const timer = setTimeout(() => {
      onValuesChange(values);
    }, 180);

    return () => clearTimeout(timer);
  }, [values, onValuesChange]);

  return null;
}

export default function FormBuilder<T extends FormikValues = FormikValues>(props: FormBuilderProps<T>) {
  const {
    initialValues,
    validationSchema,
    onSubmit = _noop,
    fields = [],
    actions = [],
    actionClassName = "",
    className = "",
    onValuesChange,
    enableReinitialize = false,
    children,
    formikRef,
  } = props;

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={onSubmit}
      enableReinitialize={enableReinitialize}
      innerRef={formikRef}
    >
      <Form className={classNames("flex flex-col gap-3", className)}>
        {onValuesChange && <FormValuesWatcher onValuesChange={onValuesChange} />}

        {fields.map((field, index) => {
          if (field.type === "text") {
            return <TextField key={field.name} {...field} />;
          }
          if (field.type === "password") {
            return <PasswordField key={field.name} {...field} />;
          }
          if (field.type === "select") {
            return <SelectField key={field.name} {...field} />;
          }
          if (field.type === "textarea") {
            return <TextAreaField key={field.name} {...field} />;
          }
          if (field.type === "checkbox") {
            return <CheckboxField key={field.name} {...field} />;
          }
          if (field.type === "custom") {
            return <CustomField key={`custom-${index}`} {...field} />;
          }
          return null;
        })}

        {children}

        {actions.length > 0 && (
          <div className={classNames("mt-2 flex items-center gap-2", actionClassName)}>
            {actions.map((action) => {
              if (action.type === "submit") {
                const { label = "Submit", className: btnCls } = action;
                return (
                  <button
                    key={action.type}
                    type="submit"
                    className={classNames(
                      "rounded-md bg-primary-500 px-4 py-2 text-sm font-medium text-white",
                      "hover:bg-primary-600 transition-colors cursor-pointer",
                      btnCls,
                    )}
                  >
                    {label}
                  </button>
                );
              }
              if (action.type === "reset") {
                const { label = "Reset", className: btnCls } = action;
                return (
                  <button
                    key={action.type}
                    type="reset"
                    className={classNames(
                      "rounded-md bg-slate-200 px-4 py-2 text-sm font-medium text-slate-700",
                      "hover:bg-slate-300 transition-colors cursor-pointer",
                      btnCls,
                    )}
                  >
                    {label}
                  </button>
                );
              }
              return null;
            })}
          </div>
        )}
      </Form>
    </Formik>
  );
}
