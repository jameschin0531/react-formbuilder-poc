import { useCallback, useMemo, useState } from "react";
import { Field, Form, Formik, useFormikContext, type FieldProps } from "formik";
import { AsyncTextInput } from "./AsyncTextInput";
import {
  checkUsernameAvailable,
  createAsyncValidator,
  validatePromoCode,
} from "./mockApi";

interface SignupValues {
  username: string;
  promoCode: string;
}

const initial: SignupValues = { username: "", promoCode: "" };

/**
 * Formik version of the same form. Functionally equivalent UX, but you have
 * to assemble several pieces yourself:
 *
 *  1. Per-field `isValidating` is NOT exposed by Formik — only form-level
 *     `isValidating`. So either spinners flash on every field whenever ANY
 *     async validation is running, or you track per-field validation state
 *     manually. We do the latter via a useReducer-style state.
 *  2. There's no built-in `isValid` per field that excludes async results;
 *     `meta.error` is the only signal, and it's only present after the
 *     async call resolves.
 *  3. The validator must be wired through Field's `validate` prop and you
 *     have to remember it must return `undefined` for "no error" (NOT true
 *     like RHF).
 */

export function FormikAsyncForm() {
  const [submitted, setSubmitted] = useState<SignupValues | null>(null);

  const asyncCheckUsername = useMemo(() => createAsyncValidator(checkUsernameAvailable, 400), []);
  const asyncCheckPromo = useMemo(() => createAsyncValidator(validatePromoCode, 400), []);

  const validateUsername = useCallback(
    async (value: string): Promise<string | undefined> => {
      if (!value) return "Username is required";
      if (value.length < 3) return "At least 3 characters";
      if (value.length > 20) return "Max 20 characters";
      const result = await asyncCheckUsername(value);
      if (result === "stale") return undefined;
      return result ? undefined : "Username already taken";
    },
    [asyncCheckUsername],
  );

  const validatePromo = useCallback(
    async (value: string): Promise<string | undefined> => {
      if (!value) return undefined;
      const result = await asyncCheckPromo(value);
      if (result === "stale") return undefined;
      return result ? undefined : "Promo code is invalid";
    },
    [asyncCheckPromo],
  );

  return (
    <section className="rounded-lg border border-amber-300 bg-white p-5 shadow-sm">
      <header className="mb-4">
        <h2 className="text-lg font-semibold text-amber-700">Formik (clunky)</h2>
        <p className="text-xs text-slate-500">
          Same functional behavior — but you must hand-roll per-field{" "}
          <code className="rounded bg-slate-100 px-1">isValidating</code> tracking and remember
          Formik's <code className="rounded bg-slate-100 px-1">undefined</code>
          -means-valid validator contract.
        </p>
      </header>

      <Formik<SignupValues>
        initialValues={initial}
        validateOnBlur
        validateOnChange={false}
        onSubmit={(values) => {
          setSubmitted(values);
        }}
      >
        <Form className="flex flex-col gap-4">
          {/* Manual per-field isValidating tracker */}
          <PerFieldValidatingTracker>
            {(validating) => (
              <>
                <Field name="username" validate={validateUsername}>
                  {({ field, meta, form }: FieldProps) => (
                    <AsyncTextInput
                      name={field.name}
                      label="Username"
                      hint='Try "alice" (taken) or "carol" (available)'
                      placeholder="your-username"
                      value={field.value ?? ""}
                      onChange={(e) => {
                        field.onChange(e);
                        // Mark as in-flight; cleared after validateField resolves.
                        validating.setField("username", true);
                        form.validateField("username").finally(() => {
                          validating.setField("username", false);
                        });
                      }}
                      onBlur={(e) => {
                        field.onBlur(e);
                        validating.setField("username", true);
                        form.validateField("username").finally(() => {
                          validating.setField("username", false);
                        });
                      }}
                      error={meta.touched ? meta.error : undefined}
                      isValidating={validating.get("username")}
                      isValid={meta.touched && !meta.error && !validating.get("username") && Boolean(field.value)}
                    />
                  )}
                </Field>

                <Field name="promoCode" validate={validatePromo}>
                  {({ field, meta, form }: FieldProps) => (
                    <AsyncTextInput
                      name={field.name}
                      label="Promo Code (optional)"
                      hint='Try "WELCOME10" (valid) or "FAKE" (invalid)'
                      placeholder="WELCOME10"
                      value={field.value ?? ""}
                      onChange={(e) => {
                        field.onChange(e);
                        validating.setField("promoCode", true);
                        form.validateField("promoCode").finally(() => {
                          validating.setField("promoCode", false);
                        });
                      }}
                      onBlur={(e) => {
                        field.onBlur(e);
                        validating.setField("promoCode", true);
                        form.validateField("promoCode").finally(() => {
                          validating.setField("promoCode", false);
                        });
                      }}
                      error={meta.touched ? meta.error : undefined}
                      isValidating={validating.get("promoCode")}
                      isValid={meta.touched && !meta.error && !validating.get("promoCode") && Boolean(field.value)}
                    />
                  )}
                </Field>
              </>
            )}
          </PerFieldValidatingTracker>

          <SubmitButton />
        </Form>
      </Formik>

      {submitted && (
        <pre className="mt-4 overflow-auto rounded bg-slate-900 p-3 text-xs text-slate-100">
          submitted: {JSON.stringify(submitted, null, 2)}
        </pre>
      )}
    </section>
  );
}

// ─── Per-field isValidating tracker (workaround for Formik) ────────────────
// Formik exposes only form-level `isValidating`, not per-field. We have to
// wire this up manually with a state map.
type FieldName = "username" | "promoCode";

interface ValidatingApi {
  get: (field: FieldName) => boolean;
  setField: (field: FieldName, value: boolean) => void;
}

function PerFieldValidatingTracker({ children }: { children: (api: ValidatingApi) => React.ReactNode }) {
  const [state, setState] = useState<Record<FieldName, boolean>>({ username: false, promoCode: false });
  const api: ValidatingApi = useMemo(
    () => ({
      get: (f) => state[f],
      setField: (f, v) =>
        setState((prev) => (prev[f] === v ? prev : { ...prev, [f]: v })),
    }),
    [state],
  );
  return <>{children(api)}</>;
}

function SubmitButton() {
  const { isValid, isValidating, isSubmitting, dirty } = useFormikContext<SignupValues>();
  const disabled = !isValid || isValidating || isSubmitting || !dirty;
  return (
    <div className="flex items-center gap-3">
      <button
        type="submit"
        disabled={disabled}
        className="rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Submitting…" : "Sign up"}
      </button>
      <span className="text-xs text-slate-500">
        Disabled when form-level <code>isValidating</code> is true (any field).
      </span>
    </div>
  );
}
