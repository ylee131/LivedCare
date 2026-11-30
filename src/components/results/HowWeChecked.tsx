import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { AnalysisResult } from "@/lib/schema";

/** Transparency panel: what the safety layer did. Useful for clinicians reviewing the tool. */
export function HowWeChecked({ result }: { result: AnalysisResult }) {
  const n = result.guardrails.length;
  return (
    <details className="group mt-8 rounded-3xl bg-sunken/70 p-5 ring-1 ring-line print:hidden">
      <summary className="flex min-h-10 cursor-pointer list-none items-center gap-3 font-semibold">
        <ShieldCheck className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
        <span className="flex-1">How LivedCare checked this</span>
        <span className="text-sm font-normal text-ink-faint group-open:hidden">Show</span>
      </summary>
      <div className="mt-4 space-y-3 text-[0.95rem] leading-relaxed text-ink-soft">
        <p>
          AI helped organize what you entered. Before showing you the result, LivedCare ran separate safety checks
          designed to keep the analysis grounded in your own words and your original care plan. They check that:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            anything marked “You told us” matches your own words — and only where you described a difficulty, not
            just a fact about your life;
          </li>
          <li>connections we inferred are shown as “worth asking about”, not as something you said;</li>
          <li>nothing is assumed from who you are;</li>
          <li>nothing suggests changing your medicine or treatment;</li>
          <li>care-plan steps match what you entered, without new doses or timing;</li>
          <li>resources come only from our listings, never from the AI.</li>
        </ul>
        <p className="text-ink-faint">
          These safeguards reduce known risks but cannot eliminate every possible AI error. They are not a clinical
          review — your care team is the right place to check anything important.
        </p>
        <p>
          {n === 0
            ? "For your plan, the checks didn't need to change anything."
            : `For your plan, the checks made ${n} adjustment${n === 1 ? "" : "s"}:`}
        </p>
        {n > 0 && (
          <ul className="space-y-1.5">
            {result.guardrails.map((g, i) => (
              <li key={i} className="rounded-xl bg-surface px-3 py-2 ring-1 ring-line">
                {g.detail}
              </li>
            ))}
          </ul>
        )}
        {result.redactions > 0 && (
          <p>
            We removed {result.redactions} piece{result.redactions === 1 ? "" : "s"} of possible identifying information
            before sending anything to the AI.
          </p>
        )}
        <p>
          <Link href="/evaluation" className="font-semibold text-brand-700 underline underline-offset-4">
            See how LivedCare is tested
          </Link>
        </p>
      </div>
    </details>
  );
}
