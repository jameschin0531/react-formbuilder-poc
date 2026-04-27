import { useEffect, useRef } from "react";
import {
  useForm,
  FormProvider,
  useFormContext,
  useWatch,
  useFormState,
  Controller,
  type FieldValues,
  type DefaultValues,
  type Resolver,
  type FieldError,
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { classNames } from "@shared/classNames";
import type { Action, FormBuilderField, FormBuilderProps } from "./types";
import TextInput from "./fields/TextInput";
import TextAreaInput from "./fields/TextAreaInput";
import Dropdown from "./fields/Dropdown";
import CheckboxInput from "./fields/CheckboxInput";
import Button from "./fields/Button";

/**
 * React Hook Form FormBuilder — written for per-field re-render correctness.
 *
 * Design:
 *  1. The ROOT does NOT call `watch()` or `useWatch()`. Therefore the root
 *     does not re-render on keystroke.
 *  2. Each field is rendered through a `Controller` (subscribed only to its
 *     own value) — so only the field whose value changed re-renders.
 *  3. Per-field error subscription via Controller's `fieldState` (not via
 *     a sibling `useFormState({ name })`) — message-stable equality keeps
 *     unchanged-error fields from re-rendering when Yup mints a new errors
 *     object on every keystroke.
 *  4. Cross-cutting concerns that need all values (`onValueChange`, action
 *     `disabled` callbacks, custom action render) are isolated into leaf
 *     subcomponents (`ValueChangeObserver`, `ActionsRenderer`) that subscribe
 *     via `useWatch`. They re-render on every keystroke, but they render
 *     null or a small subtree — they don't drag the entire form with them.
 *
 * Avoid the common anti-pattern: do NOT add `const allValues = watch()` or
 * `const watchedValues = useWatch({ control })` at the top of this component.
 * Doing so subscribes the entire FormBuilder + every field to every change,
 * defeating the per-field model and giving you Formik-equivalent perf.
 */

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function getErrors(error: unknown): { error?: FieldError; errorsList?: FieldError[] } {
  if (!error) return {};
  if (isObject(error) && "message" in error) return { error: error as FieldError };
  if (isObject(error) && Object.keys(error).length > 0) {
    return { errorsList: Object.values(error as Record<string, FieldError>) };
  }
  return {};
}

interface FieldRendererInnerProps<T extends FieldValues> {
  field: FormBuilderField<T>;
  isVisible: boolean;
}

function FieldRendererInner<T extends FieldValues>({ field, isVisible }: FieldRendererInnerProps<T>) {
  const { control } = useFormContext<T>();
  const extraErrorMsgs = field.errormsgs ?? [];

  if (!isVisible) return null;
  if (field.type === "custom" && !field.render) return null;

  // Errors are pulled from Controller's `fieldState` (scoped & message-stable)
  // rather than `useFormState({ name })` at the wrapper level. This keeps the
  // wrapper from re-rendering when Yup mints new error objects on every
  // keystroke for unchanged fields.
  return (
    <div className={classNames("w-full", field.fieldClassName)}>
      <Controller
        name={field.name}
        control={control}
        render={({ field: controllerField, fieldState }) => {
          const { error, errorsList } = getErrors(fieldState.error);

          switch (field.type) {
            case "text":
              return (
                <TextInput
                  name={field.name}
                  label={field.label}
                  placeholder={field.placeholder}
                  required={field.required}
                  disabled={field.disabled}
                  inputType={field.inputType}
                  autoComplete={field.autoComplete}
                  maxLength={field.maxLength}
                  value={controllerField.value ?? ""}
                  onChange={controllerField.onChange}
                  onBlur={controllerField.onBlur}
                  inputRef={controllerField.ref}
                  error={error}
                  errorsList={errorsList}
                  extraErrorMsgs={extraErrorMsgs}
                />
              );
            case "textarea":
              return (
                <TextAreaInput
                  name={field.name}
                  label={field.label}
                  placeholder={field.placeholder}
                  required={field.required}
                  disabled={field.disabled}
                  rows={field.rows}
                  maxLength={field.maxLength}
                  value={controllerField.value ?? ""}
                  onChange={controllerField.onChange}
                  onBlur={controllerField.onBlur}
                  inputRef={controllerField.ref}
                  error={error}
                  errorsList={errorsList}
                  extraErrorMsgs={extraErrorMsgs}
                />
              );
            case "select":
              return (
                <Dropdown
                  name={field.name}
                  label={field.label}
                  placeholder={field.placeholder}
                  required={field.required}
                  disabled={field.disabled}
                  options={field.options}
                  selected={controllerField.value}
                  onChange={controllerField.onChange}
                  error={error}
                  errorsList={errorsList}
                  extraErrorMsgs={extraErrorMsgs}
                />
              );
            case "checkbox":
              return (
                <CheckboxInput
                  name={field.name}
                  label={field.label}
                  checkboxLabel={field.checkboxLabel}
                  required={field.required}
                  disabled={field.disabled}
                  checked={Boolean(controllerField.value)}
                  onChange={controllerField.onChange}
                />
              );
            case "custom":
              // Custom render — caller is responsible for not pulling values
              // unnecessarily. We intentionally don't pass `allValues` here;
              // a custom field that needs them should `useFormContext` itself.
              return <>{field.render ? field.render(undefined as unknown as T, undefined as never) : null}</>;
            default:
              return <></>;
          }
        }}
      />
    </div>
  );
}

function FieldRendererStatic<T extends FieldValues>({ field }: { field: FormBuilderField<T> }) {
  const isVisible = field.visibility !== false;
  return <FieldRendererInner field={field} isVisible={isVisible} />;
}

function FieldRendererDynamic<T extends FieldValues>({ field }: { field: FormBuilderField<T> }) {
  const { control } = useFormContext<T>();
  const allValues = useWatch({ control }) as T;
  const isVisible = (field.visibility as (v: T) => boolean)(allValues);
  return <FieldRendererInner field={field} isVisible={isVisible} />;
}

function FieldRenderer<T extends FieldValues>({ field }: { field: FormBuilderField<T> }) {
  if (typeof field.visibility === "function") {
    return <FieldRendererDynamic field={field} />;
  }
  return <FieldRendererStatic field={field} />;
}

interface ValueChangeObserverProps<T extends FieldValues> {
  onValueChange: (values: T, key: keyof T, allValues: T) => void;
}

function ValueChangeObserver<T extends FieldValues>({ onValueChange }: ValueChangeObserverProps<T>) {
  const { control, getValues } = useFormContext<T>();
  const watchedValues = useWatch({ control });
  const prevValuesRef = useRef<T | undefined>(undefined);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(() => {
      const currentValues = getValues() as T;
      const prevValues = prevValuesRef.current;
      const keys = Object.keys(currentValues) as (keyof T)[];

      if (prevValues) {
        const changedFields = keys.reduce<Partial<T>>((acc, key) => {
          if (currentValues[key] !== prevValues[key]) {
            acc[key] = currentValues[key];
          }
          return acc;
        }, {});

        if (Object.keys(changedFields).length > 0) {
          const firstChangedKey = Object.keys(changedFields)[0] as keyof T;
          onValueChange(changedFields as T, firstChangedKey, currentValues);
        }
      } else {
        onValueChange(currentValues, keys[0], currentValues);
      }

      prevValuesRef.current = currentValues;
    }, 100);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [watchedValues, getValues, onValueChange]);

  return null;
}

interface ActionsRendererProps<T extends FieldValues> {
  actions: Action<T>[];
  actionClassName?: string;
}

function ActionsRenderer<T extends FieldValues>({ actions, actionClassName }: ActionsRendererProps<T>) {
  // We DO subscribe to all values here — but only this small subtree re-renders,
  // not the entire form. Most actions only need values when `disabled` is a
  // function, so in the common case this observer is a tiny price to pay.
  const { control, reset } = useFormContext<T>();
  const { errors } = useFormState<T>({ control });
  const allValues = useWatch({ control }) as T;

  return (
    <div className={classNames("mt-2 flex flex-wrap items-center gap-2", actionClassName)}>
      {actions.map((action, idx) => {
        if (action.type === "custom") {
          return (
            <div key={action.key ?? idx} className={action.className}>
              {action.render(allValues, errors)}
            </div>
          );
        }

        const onClick = action.type === "reset" ? () => reset() : (action.onClick ?? (() => {}));
        const disabled =
          typeof action.disabled === "function"
            ? action.disabled(allValues, errors)
            : action.disabled;

        return (
          <Button
            key={idx}
            type={action.type === "submit" ? "submit" : "button"}
            mode={action.type === "reset" ? "secondary" : "primary"}
            disabled={disabled}
            onClick={onClick}
            className={action.className}
          >
            {action.label}
          </Button>
        );
      })}
    </div>
  );
}

export default function FormBuilder<T extends FieldValues = FieldValues>(props: FormBuilderProps<T>) {
  const { fields, actions, defaultValues, validationSchema, onSubmit, className, actionClassName, wrapperClassName, onValueChange, enableReinitialize = true } = props;

  const methods = useForm<T>({
    defaultValues: defaultValues as DefaultValues<T> | undefined,
    mode: "onChange",
    reValidateMode: "onChange",
    resolver: validationSchema ? (yupResolver(validationSchema) as unknown as Resolver<T>) : undefined,
  });

  const { handleSubmit, reset } = methods;

  useEffect(() => {
    if (defaultValues && enableReinitialize) reset(defaultValues as DefaultValues<T>);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues, reset]);

  // NOTE: deliberately NO `watch()` and NO `useWatch()` at this level.
  // The root component therefore does NOT re-render on keystroke.

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className={classNames("flex flex-col gap-y-2", wrapperClassName)}>
        <div className={classNames("flex flex-col gap-3", className)}>
          {fields.map((field) => (
            <FieldRenderer key={String(field.name)} field={field} />
          ))}
        </div>

        {onValueChange && <ValueChangeObserver onValueChange={onValueChange} />}

        {actions && actions.length > 0 && (
          <ActionsRenderer actions={actions} actionClassName={actionClassName} />
        )}
      </form>
    </FormProvider>
  );
}
