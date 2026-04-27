import { classNames } from "./classNames";

interface ResultPanelProps {
  liveValues: unknown;
  lastSubmitted: unknown;
  renderCount: number;
  className?: string;
}

/**
 * Side panel that visualizes form behavior:
 *   - liveValues: snapshot of current values (debounced via onValuesChange)
 *   - lastSubmitted: payload from the most recent submit
 *   - renderCount: number of times the form component re-rendered
 *
 * The render count is the most interesting comparison metric: type a single
 * character and watch it climb in the Formik POC much faster than in the RHF
 * POC.
 */
export function ResultPanel({ liveValues, lastSubmitted, renderCount, className }: ResultPanelProps) {
  return (
    <aside
      className={classNames(
        "rounded-lg border border-slate-200 bg-white p-4 text-sm shadow-sm",
        "flex flex-col gap-4",
        className,
      )}
    >
      <Section title="Render count">
        <span className="font-mono text-2xl text-primary-600">{renderCount}</span>
        <p className="text-xs text-slate-500">Increments every time the form component re-renders.</p>
      </Section>

      <Section title="Live values (debounced)">
        <pre className="overflow-auto rounded bg-slate-900 p-3 text-xs text-slate-100">
          {JSON.stringify(liveValues, null, 2)}
        </pre>
      </Section>

      <Section title="Last submitted payload">
        <pre className="overflow-auto rounded bg-slate-900 p-3 text-xs text-slate-100">
          {lastSubmitted ? JSON.stringify(lastSubmitted, null, 2) : "(submit the form to see payload)"}
        </pre>
      </Section>
    </aside>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
      {children}
    </div>
  );
}
