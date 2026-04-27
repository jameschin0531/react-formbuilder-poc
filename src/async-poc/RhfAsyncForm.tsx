import { useCallback, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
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

export function RhfAsyncForm() {
  const [submitted, setSubmitted] = useState<SignupValues | null>(null);

  // ── Async validators ────────────────────────────────────────────────────
  // Each validator is debounced (400ms) and cached. Aborts the previous
  // in-flight request when a newer one arrives. Built once with useMemo so
  // the cache and abort controller persist across renders.
  const asyncCheckUsername = useMemo(() => createAsyncValidator(checkUsernameAvailable, 400), []);
  const asyncCheckPromo = useMemo(() => createAsyncValidator(validatePromoCode, 400), []);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting, isValid },
  } = useForm<SignupValues>({
    defaultValues: initial,
    // "onTouched" = first validation on blur, then re-validate on every change.
    // For async fields, the debounced validator inside `rules.validate` keeps
    // the API call rate tame — most keystrokes don't hit the server.
    mode: "onTouched",
    reValidateMode: "onChange",
  });

  const onSubmit = useCallback((values: SignupValues) => {
    setSubmitted(values);
  }, []);

  return (
    <section className="rounded-lg border border-emerald-300 bg-white p-5 shadow-sm">
      <header className="mb-4">
        <h2 className="text-lg font-semibold text-emerald-700">React Hook Form (clean)</h2>
        <p className="text-xs text-slate-500">
          <code className="rounded bg-slate-100 px-1">Controller</code> + per-field{" "}
          <code className="rounded bg-slate-100 px-1">fieldState.isValidating</code> drives the
          spinner directly. ~30 lines of glue total.
        </p>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {/* Username — async availability check */}
        <Controller
          name="username"
          control={control}
          rules={{
            required: "Username is required",
            minLength: { value: 3, message: "At least 3 characters" },
            maxLength: { value: 20, message: "Max 20 characters" },
            validate: async (value) => {
              if (!value || value.length < 3) return true; // let other rules handle it
              const result = await asyncCheckUsername(value);
              if (result === "stale") return true; // newer call will provide truth
              return result || "Username already taken";
            },
          }}
          render={({ field, fieldState }) => (
            <AsyncTextInput
              name={field.name}
              label="Username"
              hint='Try "alice" (taken) or "carol" (available)'
              placeholder="your-username"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              inputRef={field.ref}
              error={fieldState.error?.message}
              isValidating={fieldState.isValidating}
              isValid={fieldState.isTouched && !fieldState.invalid}
            />
          )}
        />

        {/* Promo code — async validity check */}
        <Controller
          name="promoCode"
          control={control}
          rules={{
            validate: async (value) => {
              if (!value) return true; // optional field
              const result = await asyncCheckPromo(value);
              if (result === "stale") return true;
              return result || "Promo code is invalid";
            },
          }}
          render={({ field, fieldState }) => (
            <AsyncTextInput
              name={field.name}
              label="Promo Code (optional)"
              hint='Try "WELCOME10" (valid) or "FAKE" (invalid)'
              placeholder="WELCOME10"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              inputRef={field.ref}
              error={fieldState.error?.message}
              isValidating={fieldState.isValidating}
              isValid={fieldState.isTouched && !fieldState.invalid && Boolean(field.value)}
            />
          )}
        />

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Submitting…" : "Sign up"}
          </button>
          <span className="text-xs text-slate-500">
            Submit button is enabled only when <code>isValid</code> from RHF formState is true.
          </span>
        </div>
      </form>

      {submitted && (
        <pre className="mt-4 overflow-auto rounded bg-slate-900 p-3 text-xs text-slate-100">
          submitted: {JSON.stringify(submitted, null, 2)}
        </pre>
      )}
    </section>
  );
}
