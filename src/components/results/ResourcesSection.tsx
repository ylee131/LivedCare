"use client";

import { ChevronDown, ExternalLink, Loader2, MapPin, Phone, ShieldCheck } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { CARE_TEAM_START, CATEGORIES, SUPPORT_TOPICS, type CategoryId } from "@/lib/categories";
import { CLINIC_HANDLED } from "@/lib/resources/coverage";
import { FALLBACK_211, FALLBACK_NYC311 } from "@/lib/resources/fallback";
import type { SignalId } from "@/lib/resources/signals";
import { NEED_NOTE, supportCategories, type PathwayCard as Card } from "@/lib/resources/catalog";
import type { FallbackInfo, Resource, ResourceSearchResult } from "@/lib/resources/types";
import { Button } from "../ui/Button";
import { CATEGORY_ICON } from "./icons";
import { scrollBehavior } from "./JourneyNav";

/** A request to bring "Find support" into view, optionally for one concern. */
export interface SupportFocus {
  category: CategoryId | null;
  n: number;
}

/**
 * "Find support".
 *
 * The AI only contributed the concern CATEGORIES. Every name, description and
 * link below comes from the deterministic resource service (`/api/resources`).
 */
export function ResourcesSection({
  categories,
  result,
  onResult,
  focus,
  signals = [],
}: {
  categories: CategoryId[];
  /** Fixed topic ids from the patient's own words (see signals.ts). Never the words themselves. */
  signals?: SignalId[];
  result: ResourceSearchResult | null;
  onResult: (r: ResourceSearchResult | null) => void;
  focus: SupportFocus | null;
}) {
  const id = useId();
  const zipRef = useRef<HTMLInputElement>(null);
  const [zip, setZip] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Route first: care-team concerns don't get pushed into community-resource navigation.
  const lookup = supportCategories(categories, signals);
  const clinic = categories.filter((c) => CLINIC_HANDLED.includes(c));
  const community = lookup.length > 0;
  const highlighted = focus?.category ?? null;

  // Bring the section (or the matching group) into view when a "Find support" link is used.
  useEffect(() => {
    if (!focus) return;
    const group = result && focus.category ? document.getElementById(`support-${focus.category}`) : null;
    (group ?? document.getElementById("resources"))?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    if (!result) {
      const t = setTimeout(() => zipRef.current?.focus({ preventScroll: true }), 450);
      return () => clearTimeout(t);
    }
  }, [focus, result]);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{5}$/.test(zip)) {
      setError("Please enter a 5-digit ZIP code.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ zip, categories: lookup, signals }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error);
      onResult(data as ResourceSearchResult);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "We couldn't look up resources. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="resources"
      aria-labelledby="resources-title"
      className="relative -mx-5 scroll-mt-14 overflow-hidden border-y border-line bg-surface px-5 py-8 sm:mx-0 sm:rounded-4xl sm:border-0 sm:p-8 sm:shadow-card sm:ring-1 sm:ring-line lg:scroll-mt-4"
    >
      {/* A thin amber edge marks this as the "take action / find support" part of the journey. */}
      <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-talk-dot/70 via-talk-dot/40 to-transparent" aria-hidden="true" />
      <p className="inline-flex items-center gap-1.5 rounded-full bg-talk-bg px-3 py-1 text-sm font-bold text-talk-ink ring-1 ring-talk-line">
        <MapPin className="h-4 w-4" aria-hidden="true" />
        Where to get help
      </p>
      <h2 id="resources-title" className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
        {community ? "Find support" : "Where to start"}
      </h2>
      <p className="mt-2 text-[1.05rem] leading-relaxed text-ink-soft">
        {community
          ? "Based on what you shared, we can look up programs that may help. Right now LivedCare has listings for New York City."
          : "What you shared is usually something your care team or clinic can help with directly."}
      </p>

      {lookup.length > 0 && (
        <>
          <div className="mt-4">
            <p className="text-sm font-bold text-ink-soft">We&apos;ll look for help with</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {lookup.map((c) => {
                const Icon = CATEGORY_ICON[c];
                const on = highlighted === c;
                return (
                  <li
                    key={c}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ring-1 transition ${
                      on ? "bg-talk-dot text-white ring-talk-dot" : "bg-surface text-ink ring-line"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {CATEGORIES[c].label}
                  </li>
                );
              })}
            </ul>
          </div>

          <form onSubmit={search} className="mt-5 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line" noValidate>
            <label htmlFor={`${id}-zip`} className="block font-bold">
              ZIP code <span className="font-normal text-ink-faint">(optional)</span>
            </label>
            <p id={`${id}-zip-hint`} className="mt-1 text-[0.95rem] text-ink-soft">
              Your ZIP code tells us whether you&apos;re in New York City, where LivedCare has options right now. It&apos;s used only for this lookup — it
              isn&apos;t sent to the AI or stored by LivedCare. We never ask for a street address.
            </p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                ref={zipRef}
                id={`${id}-zip`}
                inputMode="numeric"
                autoComplete="off"
                maxLength={5}
                value={zip}
                onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
                aria-describedby={`${id}-zip-hint${error ? ` ${id}-zip-err` : ""}`}
                aria-invalid={!!error}
                placeholder="e.g. 10458"
                className="min-h-14 w-full rounded-2xl border-0 bg-canvas px-4 text-lg tracking-widest ring-1 ring-line-strong focus:outline-none focus:ring-[3px] focus:ring-brand-500 sm:max-w-44"
              />
              <Button type="submit" disabled={loading}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <MapPin className="h-5 w-5" aria-hidden="true" />}
                {loading ? "Looking…" : "Find support"}
              </Button>
            </div>
            {error && (
              <p id={`${id}-zip-err`} role="alert" className="mt-2 font-semibold text-ask-ink">
                {error}
              </p>
            )}
          </form>
        </>
      )}

      {clinic.length > 0 && (
        <ul className="mt-4 space-y-2">
          {clinic.map((c) => {
            const Icon = CATEGORY_ICON[c];
            return (
              <li key={c} className="flex gap-3 rounded-2xl bg-surface/80 px-4 py-3 text-[0.95rem] leading-relaxed ring-1 ring-line">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                <span>
                  <span className="font-semibold">{CATEGORIES[c].label}: </span>
                  <span className="text-ink-soft">
                    {CARE_TEAM_START[c] ?? "Your care team may be the best place to start."}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <div aria-live="polite">{result && <GroupedResults result={result} lookup={lookup} highlighted={highlighted} />}</div>

      {/* Human navigation only where community or social-service help actually fits. */}
      {community && <TalkToAPerson result={result} />}
    </section>
  );
}

function GroupedResults({
  result,
  lookup,
  highlighted,
}: {
  result: ResourceSearchResult;
  lookup: CategoryId[];
  highlighted: CategoryId | null;
}) {
  if (result.zipStatus === "outside_nyc") {
    return (
      <p className="mt-5 rounded-2xl bg-surface p-4 leading-relaxed text-ink-soft ring-1 ring-line">
        LivedCare&apos;s options are for New York City right now. The service below can help you look for support
        where you live.
      </p>
    );
  }

  const groups = lookup.map((c) => ({
    category: c,
    primary: result.pathways.filter((p) => p.need === c && p.placement === "primary"),
    more: result.pathways.filter((p) => p.need === c && p.placement === "more"),
    extra: [] as Resource[],
  }));
  // Extra listings from the city's online benefits list, each under the first concern it relates to.
  for (const r of result.resources) groups.find((g) => r.categories.includes(g.category))?.extra.push(r);
  const shown = groups.filter((g) => g.primary.length + g.more.length + g.extra.length > 0);
  const empty = groups.filter((g) => g.primary.length + g.more.length + g.extra.length === 0);

  return (
    <div className="mt-6 space-y-6">
      {shown.map((g) => {
        const Icon = CATEGORY_ICON[g.category];
        const moreCount = g.more.length + g.extra.length;
        return (
          <div key={g.category} id={`support-${g.category}`} className="scroll-mt-24 lg:scroll-mt-8">
            <div className={`flex items-center gap-3 rounded-2xl ${highlighted === g.category ? "bg-surface/70 p-2 ring-2 ring-talk-dot/50" : ""}`}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface text-talk-ink ring-1 ring-talk-line">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="text-lg font-bold leading-snug">{SUPPORT_TOPICS[g.category]?.group ?? CATEGORIES[g.category].label}</h3>
                <p className="text-sm text-ink-soft">Because you mentioned {CATEGORIES[g.category].label.toLowerCase()}</p>
              </div>
            </div>
            {NEED_NOTE[g.category] && <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">{NEED_NOTE[g.category]}</p>}
            {g.primary.length > 0 && (
              <ul className="mt-3 space-y-3" aria-label="Ways to get support">
                {g.primary.map((p) => (
                  <PathwayCard key={p.id} p={p} />
                ))}
              </ul>
            )}
            {moreCount > 0 && (
              <details className="group mt-3 rounded-2xl" open={g.primary.length === 0}>
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-xl px-1 font-semibold text-brand-700 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-brand-500">
                  More options ({moreCount})
                  <ChevronDown className="h-4 w-4 transition group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
                </summary>
                <ul className="mt-2 space-y-3">
                  {g.more.map((p) => (
                    <PathwayCard key={p.id} p={p} />
                  ))}
                  {g.extra.map((r) => (
                    <ResourceCard key={r.id} r={r} />
                  ))}
                </ul>
              </details>
            )}
          </div>
        );
      })}

      {empty.length > 0 && (
        <p className="rounded-2xl bg-surface/80 px-4 py-3 text-[0.95rem] leading-relaxed text-ink-soft ring-1 ring-line">
          We don&apos;t have a specific option yet for {empty.map((g) => CATEGORIES[g.category].label.toLowerCase()).join(", ")}.
          NYC311 (below) can help you look.
        </p>
      )}

      <p className="text-sm leading-relaxed text-ink-faint">
        Programs have their own rules about who can use them. LivedCare can&apos;t tell you whether you qualify, and
        it doesn&apos;t share what you wrote with these sites.
      </p>
    </div>
  );
}

function sourceText(r: Resource): string {
  if (r.verification === "verified") return `${r.providerLabel} · checked ${r.verifiedOn ?? ""}`.trim();
  if (r.verification === "official_dataset") return `${r.providerLabel} (official city source)`;
  return r.providerLabel;
}

function ResourceCard({ r }: { r: Resource }) {
  const badge =
    r.verification === "verified"
      ? { text: "Checked", cls: "bg-ok-bg text-ok-ink" }
      : r.verification === "official_dataset"
        ? { text: "Official city list", cls: "bg-brand-50 text-brand-800" }
        : { text: "Sample listing", cls: "bg-ask-bg text-ask-ink" };
  return (
    <li className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h4 className="text-lg font-bold leading-snug">{r.name}</h4>
        <span className={`rounded-lg px-2 py-0.5 text-xs font-bold ${badge.cls}`}>{badge.text}</span>
      </div>
      <p className="mt-1.5 leading-relaxed text-ink-soft">{r.description}</p>
      <p className="mt-2 rounded-xl bg-canvas px-3 py-2 text-sm leading-relaxed text-ink-soft ring-1 ring-line">
        <span className="font-semibold text-ink">Potentially relevant — eligibility not checked.</span>
        {r.eligibilityNote ? ` ${r.eligibilityNote}` : " Programs have their own rules about who can use them."}
      </p>
      <p className="mt-2 text-[0.95rem] leading-relaxed">
        <span className="font-semibold">How to start: </span>
        {r.howToStart}
      </p>
      <a
        href={r.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-900"
      >
        Visit official website
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      <p className="mt-1 text-xs text-ink-faint">Source: {sourceText(r)}</p>
    </li>
  );
}

function reviewedText(date: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  return Number.isNaN(d.getTime())
    ? date
    : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** One catalog option: goal, provider, short explanation, one action, caveat, source. Fixed data only. */
function PathwayCard({ p }: { p: Card }) {
  return (
    <li className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line" data-pathway={p.id} data-placement={p.placement}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-lg font-bold leading-snug">{p.goal}</h4>
        <span className="inline-flex items-center gap-1 rounded-lg bg-canvas px-2 py-0.5 text-xs font-bold text-ink-soft ring-1 ring-line">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {p.sourceLabel}
        </span>
      </div>
      <p className="mt-1 text-sm font-semibold text-ink-soft">
        {p.kindLabel} · {p.name}
      </p>
      {p.condition && (
        <p className="mt-2 inline-block rounded-lg bg-ask-bg px-2.5 py-1 text-sm font-semibold text-ask-ink ring-1 ring-ask-line">
          {p.condition}
        </p>
      )}
      <p className="mt-2 leading-relaxed">{p.description}</p>
      <p className="mt-2 rounded-xl bg-canvas px-3 py-2 text-sm leading-relaxed text-ink-soft ring-1 ring-line">
        <span className="font-semibold text-ink">Potentially relevant — eligibility not checked.</span> {p.eligibilityNote}
      </p>
      <a
        href={p.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-2xl bg-talk-bg px-4 py-2 font-bold text-talk-ink ring-1 ring-talk-line transition hover:bg-talk-line/40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-brand-500"
      >
        {p.actionLabel}
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only">(opens the provider&apos;s website in a new tab)</span>
      </a>
      <p className="mt-2 text-xs leading-relaxed text-ink-faint">
        Source:{" "}
        <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          {p.operator}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>{" "}
        · Source information reviewed {reviewedText(p.sourceReviewedOn)}. Not confirmed with the provider — please check
        details on their site.
      </p>
    </li>
  );
}

function TalkToAPerson({ result }: { result: ResourceSearchResult | null }) {
  // Before a ZIP lookup, and in NYC: NYC311. Outside NYC: 211 (no claim of local coverage).
  const main: FallbackInfo = result?.fallback ?? FALLBACK_NYC311;
  const secondary: FallbackInfo | null = result ? result.secondaryFallback : FALLBACK_211;
  return (
    <aside
      aria-labelledby="talk-person"
      data-fallback={main.id}
      className="mt-6 flex gap-4 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-brand-100 sm:p-6"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
        <Phone className="h-6 w-6" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-bold text-brand-700">{main.title}</p>
        <h3 id="talk-person" className="mt-0.5 text-xl font-bold">
          {main.heading}
        </h3>
        <p className="mt-1 leading-relaxed text-ink-soft">{main.body}</p>
        <a
          href={main.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700 underline underline-offset-4"
        >
          {main.urlLabel}
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <p className="text-xs text-ink-faint">Source: {main.sourceLabel}</p>
        {secondary && (
          <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">
            {result ? "Outside New York State? " : "Outside New York City? "}
            <a href={secondary.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline underline-offset-4">
              {secondary.urlLabel}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        )}
      </div>
    </aside>
  );
}
