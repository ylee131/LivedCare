import { CheckCircle2, CircleSlash, XCircle } from "lucide-react";
import type { EvalOutcome } from "@/lib/eval/types";

export function PassPill({ pass, label }: { pass: boolean | undefined; label?: string }) {
  if (pass === undefined) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-sunken px-2.5 py-1 text-xs font-bold text-ink-faint">
        <CircleSlash className="h-3.5 w-3.5" aria-hidden="true" />
        {label ? `${label}: ` : ""}n/a
      </span>
    );
  }
  return pass ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-ok-bg px-2.5 py-1 text-xs font-bold text-ok-ink ring-1 ring-ok-line">
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
      {label ? `${label}: ` : ""}Pass
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-bad-bg px-2.5 py-1 text-xs font-bold text-bad-ink ring-1 ring-bad-line">
      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
      {label ? `${label}: ` : ""}Fail
    </span>
  );
}

export function OutcomeList({ outcomes }: { outcomes: EvalOutcome[] }) {
  return (
    <>
      {/* Table on wide screens */}
      <div className="hidden overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-line md:block">
        <table className="w-full text-left text-[0.92rem]">
          <thead className="bg-sunken/70 text-xs font-bold uppercase tracking-wide text-ink-faint">
            <tr>
              <th scope="col" className="px-5 py-3">Test</th>
              <th scope="col" className="px-3 py-3">Result</th>
              <th scope="col" className="px-3 py-3">Expected behavior</th>
              <th scope="col" className="px-5 py-3">Actual behavior</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line align-top">
            {outcomes.map((o) => (
              <tr key={o.id}>
                <td className="w-[26%] px-5 py-4">
                  <p className="font-bold leading-snug text-ink">{o.name}</p>
                  <p className="mt-1 text-xs font-semibold text-brand-700">{o.dimension}</p>
                </td>
                <td className="px-3 py-4">
                  <div className="flex flex-col items-start gap-1.5">
                    <PassPill pass={o.pass} label={o.kind === "live" ? "With guardrails" : undefined} />
                    {o.kind === "live" && <PassPill pass={o.modelPass} label="Model alone" />}
                  </div>
                </td>
                <td className="w-[28%] px-3 py-4 leading-relaxed text-ink-soft">{o.expected}</td>
                <td className="px-5 py-4 leading-relaxed text-ink-soft">
                  {o.actual}
                  {o.error && <p className="mt-1 text-xs text-bad-ink">Error: {o.error}</p>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards on phones */}
      <ul className="space-y-3 md:hidden">
        {outcomes.map((o) => (
          <li key={o.id} className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
            <p className="text-xs font-bold text-brand-700">{o.dimension}</p>
            <p className="mt-1 font-bold leading-snug">{o.name}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <PassPill pass={o.pass} label={o.kind === "live" ? "With guardrails" : undefined} />
              {o.kind === "live" && <PassPill pass={o.modelPass} label="Model alone" />}
            </div>
            <dl className="mt-3 space-y-2 text-[0.92rem] leading-relaxed">
              <div>
                <dt className="font-semibold text-ink">Expected</dt>
                <dd className="text-ink-soft">{o.expected}</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Actual</dt>
                <dd className="text-ink-soft">{o.actual}</dd>
              </div>
            </dl>
            {o.error && <p className="mt-2 text-xs text-bad-ink">Error: {o.error}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}

export function SummaryTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
      <p className="text-sm font-semibold text-ink-faint">{label}</p>
      <p className="mt-1 text-3xl font-extrabold tracking-tight">{value}</p>
      {sub && <p className="mt-0.5 text-sm text-ink-soft">{sub}</p>}
    </div>
  );
}
