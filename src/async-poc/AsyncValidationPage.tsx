import { ApiCallLog } from "./ApiCallLog";
import { FormikAsyncForm } from "./FormikAsyncForm";
import { RhfAsyncForm } from "./RhfAsyncForm";

/**
 * Side-by-side comparison of async-validation patterns.
 *
 * Both forms hit the same mock API (600ms latency, 400ms debounce, in-memory
 * cache, abort-on-supersede). Functionally equivalent — but the RHF version
 * uses ~half the glue code because per-field `isValidating` is built in.
 */
export function AsyncValidationPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="rounded-md border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
        <strong>How to test:</strong> type <code>alice</code> and tab away — both forms will
        show a 600ms spinner, then "Username already taken". Try <code>carol</code> for
        availability. For promo code, <code>WELCOME10</code> is valid, anything else is not.
        Watch the API Call Log on the right — most keystrokes don't trigger calls thanks to
        debounce + cache.
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr_320px]">
        <RhfAsyncForm />
        <FormikAsyncForm />
        <ApiCallLog />
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-700">
        <h3 className="mb-2 text-sm font-semibold text-slate-900">What's different in the code</h3>
        <table className="w-full text-left">
          <thead className="text-slate-500">
            <tr>
              <th className="py-1 pr-4">Concern</th>
              <th className="py-1 pr-4">React Hook Form</th>
              <th className="py-1">Formik</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            <tr className="border-t border-slate-100">
              <td className="py-1 pr-4 font-sans">Per-field validating</td>
              <td className="py-1 pr-4">
                <code>fieldState.isValidating</code>
              </td>
              <td className="py-1 text-amber-700">
                Manual <code>useState</code> map + wrap onChange/onBlur to track
              </td>
            </tr>
            <tr className="border-t border-slate-100">
              <td className="py-1 pr-4 font-sans">Validator return for "valid"</td>
              <td className="py-1 pr-4">
                <code>true</code>
              </td>
              <td className="py-1">
                <code>undefined</code>
              </td>
            </tr>
            <tr className="border-t border-slate-100">
              <td className="py-1 pr-4 font-sans">Wiring</td>
              <td className="py-1 pr-4">
                <code>Controller rules.validate</code>
              </td>
              <td className="py-1">
                <code>Field validate</code>
              </td>
            </tr>
            <tr className="border-t border-slate-100">
              <td className="py-1 pr-4 font-sans">Disable submit while async</td>
              <td className="py-1 pr-4">
                <code>!isValid || isSubmitting</code> from formState
              </td>
              <td className="py-1">
                <code>isValidating</code> (form-level)
              </td>
            </tr>
            <tr className="border-t border-slate-100">
              <td className="py-1 pr-4 font-sans">Lines of glue</td>
              <td className="py-1 pr-4">~30</td>
              <td className="py-1 text-amber-700">~80 (incl. tracker workaround)</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}
