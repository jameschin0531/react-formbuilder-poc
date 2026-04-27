import { useEffect, useState } from "react";
import { classNames } from "@shared/classNames";
import { clearApiLog, getApiLog, subscribeApiLog, type ApiLogEntry } from "./mockApi";

const RESULT_COLOR: Record<ApiLogEntry["result"], string> = {
  available: "bg-emerald-100 text-emerald-800",
  valid: "bg-emerald-100 text-emerald-800",
  taken: "bg-red-100 text-red-800",
  invalid: "bg-red-100 text-red-800",
  aborted: "bg-slate-200 text-slate-600",
};

export function ApiCallLog() {
  const [, setTick] = useState(0);

  useEffect(() => subscribeApiLog(() => setTick((t) => t + 1)), []);

  const log = getApiLog();

  return (
    <aside className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <header className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Mock API call log</h3>
          <p className="text-xs text-slate-500">
            {log.length} call{log.length === 1 ? "" : "s"} hit the "server"
          </p>
        </div>
        <button
          type="button"
          onClick={clearApiLog}
          className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
        >
          Clear
        </button>
      </header>

      {log.length === 0 ? (
        <p className="text-xs text-slate-400">
          (No calls yet. Type something into the username or promo code field.)
        </p>
      ) : (
        <ul className="flex max-h-60 flex-col gap-1 overflow-auto text-xs font-mono">
          {[...log].reverse().map((entry, i) => (
            <li key={`${entry.ts}-${i}`} className="flex items-center gap-2">
              <span className="text-slate-400">{new Date(entry.ts).toLocaleTimeString()}</span>
              <span className="text-slate-700">{entry.endpoint}</span>
              <span className="text-slate-500">"{entry.value}"</span>
              <span className={classNames("rounded-full px-2 py-0.5 text-[10px]", RESULT_COLOR[entry.result])}>
                {entry.result}
              </span>
            </li>
          ))}
        </ul>
      )}
      <footer className="mt-3 border-t border-slate-200 pt-2 text-[11px] text-slate-500">
        <strong className="text-slate-600">Mock data:</strong>
        <div>
          taken usernames: <code className="text-slate-700">admin, alice, bob, jameschin</code>
        </div>
        <div>
          valid promo codes: <code className="text-slate-700">WELCOME10, GAMEON, BONUS50</code>
        </div>
        <div className="mt-1 text-slate-400">Network latency: 600 ms · Debounce: 400 ms</div>
      </footer>
    </aside>
  );
}
