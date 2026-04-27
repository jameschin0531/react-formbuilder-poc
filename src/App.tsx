import { useState } from "react";
import { classNames } from "@shared/classNames";
import FormikExampleForm from "./formik-poc/ExampleForm";
import RhfExampleForm from "./rhf-poc/ExampleForm";
import { AsyncValidationPage } from "./async-poc/AsyncValidationPage";

type Tab = "formik" | "rhf" | "all" | "async";

const TABS: { id: Tab; label: string }[] = [
  { id: "formik", label: "Formik" },
  { id: "rhf", label: "React Hook Form" },
  { id: "all", label: "Side-by-side" },
  { id: "async", label: "Async Validation" },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("formik");

  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col gap-6 px-4 py-8">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">FormBuilder POC</h1>
        <p className="text-sm text-slate-600">
          Side-by-side comparison of two FormBuilder implementations:{" "}
          <span className="font-mono">white-label-demo</span> (Formik) and a correctly-written{" "}
          <strong>React Hook Form</strong> variant (per-field re-render, no root{" "}
          <code className="rounded bg-slate-100 px-1">watch()</code>). Both forms validate
          against the same Yup schema. The 4th tab demonstrates async validation patterns.
        </p>
      </header>

      <nav className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={classNames(
              "rounded-md px-4 py-2 text-sm font-medium transition-colors",
              tab === t.id
                ? "bg-primary-500 text-white"
                : "bg-white text-slate-700 hover:bg-slate-100",
            )}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab !== "async" && (
        <section className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <strong>How to read the badges:</strong> the small{" "}
          <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
            r:N
          </span>{" "}
          next to each text-input label is that field's render count. Type a single character
          into one field and watch which other fields' counts also climb.
          <ul className="mt-1 list-disc pl-5">
            <li>
              <strong>Formik:</strong> every field's <code>r:</code> climbs on every keystroke
              (whole-form re-render — library-inherent).
            </li>
            <li>
              <strong>React Hook Form:</strong> only the changed field's <code>r:</code> climbs,
              because the FormBuilder doesn't subscribe to all values at the root and reads
              errors from <code>Controller.fieldState</code>.
            </li>
          </ul>
        </section>
      )}

      <main className="flex flex-col gap-8">
        {tab === "formik" && <FormikExampleForm />}
        {tab === "rhf" && <RhfExampleForm />}
        {tab === "all" && (
          <>
            <FormikExampleForm />
            <hr className="border-slate-200" />
            <RhfExampleForm />
          </>
        )}
        {tab === "async" && <AsyncValidationPage />}
      </main>
    </div>
  );
}
