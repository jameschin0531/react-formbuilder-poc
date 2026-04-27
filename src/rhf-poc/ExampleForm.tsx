import { useCallback, useState } from "react";
import FormBuilder from "./FormBuilder";
import type { FormBuilderField } from "./types";
import { ResultPanel } from "@shared/ResultPanel";
import { useRenderCount } from "@shared/useRenderCount";
import {
  initialRegistrationValues,
  registrationSchema,
  ROLE_OPTIONS,
  type RegistrationFormValues,
} from "@shared/exampleSchema";

const fields: FormBuilderField<RegistrationFormValues>[] = [
  { type: "text", name: "fullName", label: "Full Name", placeholder: "Jane Doe", required: true },
  { type: "text", name: "email", label: "Email", placeholder: "jane@example.com", inputType: "email", required: true, autoComplete: "email" },
  { type: "text", name: "password", label: "Password", placeholder: "min 8 chars, must contain a digit", inputType: "password", required: true, autoComplete: "new-password" },
  { type: "select", name: "role", label: "Role", required: true, options: [...ROLE_OPTIONS] },
  { type: "textarea", name: "bio", label: "Bio", placeholder: "Tell us about yourself (optional)", maxLength: 200, rows: 3 },
  { type: "checkbox", name: "acceptTerms", checkboxLabel: "I accept the terms and conditions", required: true },
];

export default function RhfExampleForm() {
  const renderCount = useRenderCount();
  const [liveValues, setLiveValues] = useState<RegistrationFormValues>(initialRegistrationValues);
  const [lastSubmitted, setLastSubmitted] = useState<RegistrationFormValues | null>(null);

  const handleValueChange = useCallback(
    (_changed: RegistrationFormValues, _key: keyof RegistrationFormValues, allValues: RegistrationFormValues) => {
      setLiveValues(allValues);
    },
    [],
  );

  const handleSubmit = useCallback((data: RegistrationFormValues) => {
    setLastSubmitted(data);
  }, []);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className="rounded-lg border border-emerald-300 bg-white p-5 shadow-sm">
        <header className="mb-4">
          <h2 className="text-lg font-semibold text-emerald-700">React Hook Form</h2>
          <p className="text-xs text-slate-500">
            Per-field re-render: only the field whose value changed re-renders. Errors come from
            Controller's <code className="rounded bg-slate-100 px-1">fieldState</code>; values
            for cross-cutting needs are pulled in leaf observers, never at the root.
          </p>
        </header>
        <FormBuilder<RegistrationFormValues>
          defaultValues={initialRegistrationValues}
          validationSchema={registrationSchema}
          onSubmit={handleSubmit}
          onValueChange={handleValueChange}
          fields={fields}
          actions={[
            { type: "submit", label: "Register" },
            { type: "reset", label: "Reset" },
          ]}
        />
      </section>

      <ResultPanel liveValues={liveValues} lastSubmitted={lastSubmitted} renderCount={renderCount} />
    </div>
  );
}
