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
  { type: "password", name: "password", label: "Password", placeholder: "min 8 chars, must contain a digit", required: true, autoComplete: "new-password" },
  { type: "select", name: "role", label: "Role", required: true, options: [...ROLE_OPTIONS] },
  { type: "textarea", name: "bio", label: "Bio", placeholder: "Tell us about yourself (optional)", maxLength: 200, rows: 3 },
  {
    type: "checkbox",
    name: "acceptTerms",
    checkboxLabel: "I accept the terms and conditions",
    required: true,
  },
];

export default function FormikExampleForm() {
  const renderCount = useRenderCount();
  const [liveValues, setLiveValues] = useState<RegistrationFormValues>(initialRegistrationValues);
  const [lastSubmitted, setLastSubmitted] = useState<RegistrationFormValues | null>(null);

  const handleValuesChange = useCallback((values: RegistrationFormValues) => {
    setLiveValues(values);
  }, []);

  const handleSubmit = useCallback((values: RegistrationFormValues) => {
    setLastSubmitted(values);
  }, []);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <header className="mb-4">
          <h2 className="text-lg font-semibold">Formik POC</h2>
          <p className="text-xs text-slate-500">Mirrors white-label-demo FormBuilder</p>
        </header>
        <FormBuilder<RegistrationFormValues>
          initialValues={initialRegistrationValues}
          validationSchema={registrationSchema}
          onSubmit={handleSubmit}
          onValuesChange={handleValuesChange}
          fields={fields}
          actions={[{ type: "submit", label: "Register" }, { type: "reset", label: "Reset" }]}
        />
      </section>

      <ResultPanel liveValues={liveValues} lastSubmitted={lastSubmitted} renderCount={renderCount} />
    </div>
  );
}
