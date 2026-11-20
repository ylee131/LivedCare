"use client";

import { ExternalLink, Loader2, MapPin, Phone, ShieldCheck } from "lucide-react";
import { useId, useState } from "react";
import { CATEGORIES, type CategoryId } from "@/lib/categories";
import type { Resource, ResourceSearchResult } from "@/lib/resources/types";
import { FALLBACK_211 } from "@/lib/resources/fallback";
import { Button } from "../ui/Button";
import { Section } from "./sections";

const CLINIC_HANDLED = new Set(["understanding_instructions", "language_communication", "technology_telehealth"]);

export function ResourcesSection({
  categories,
  result,
  onResult,
}: {
  categories: string[];
  result: ResourceSearchResult | null;
  onResult: (r: ResourceSearchResult | null) => void;
}) {
  const id = useId();
  const [zip, setZip] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lookup = categories.filter((c) => !CLINIC_HANDLED.has(c));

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
        body: JSON.stringify({ zip, categories: lookup }),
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
    <Section
      id="resources"
      icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
      title="Resources you may want to explore"
      intro={
        lookup.length > 0
          ? "We can look for programs related to what you shared. Right now we have listings for New York City."
          : undefined
      }
    >
      {lookup.length > 0 && (
        <form onSubmit={search} className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line" noValidate>
          <label htmlFor={`${id}-zip`} className="block font-bold">
            ZIP code <span className="font-normal text-ink-faint">(optional)</span>
          </label>
          <p id={`${id}-zip-hint`} className="mt-1 text-[0.95rem] text-ink-soft">
            Your ZIP code helps us find services available near you. We don&apos;t save it, and we never ask for your
            street address.
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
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
            <Button type="submit" variant="secondary" disabled={loading}>
              {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : null}
              {loading ? "Looking…" : "Find resources"}
            </Button>
          </div>
          {error && (
            <p id={`${id}-zip-err`} role="alert" className="mt-2 font-semibold text-ask-ink">
              {error}
            </p>
          )}
        </form>
      )}

      <div aria-live="polite">
        {result && <ResourceResults result={result} />}
      </div>

      <Fallback211 />
    </Section>
  );
}

function ResourceResults({ result }: { result: ResourceSearchResult }) {
  if (result.zipStatus === "outside_nyc") {
    return (
      <p className="mt-4 rounded-2xl bg-sunken p-4 leading-relaxed text-ink-soft ring-1 ring-line">
        We don&apos;t have listings for that area yet. 211 (below) can help you find local services anywhere in the
        U.S.
      </p>
    );
  }
  return (
    <div className="mt-5">
      {result.containsSampleData && (
        <p className="mb-3 flex gap-2 rounded-2xl bg-ask-bg p-3.5 text-[0.95rem] leading-relaxed text-ask-ink ring-1 ring-ask-line">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>
            <strong>Sample listings.</strong> These point to official program websites, but the details haven&apos;t
            been re-checked for this prototype. Please confirm on the official site.
          </span>
        </p>
      )}
      {result.resources.length === 0 ? (
        <p className="rounded-2xl bg-sunken p-4 text-ink-soft ring-1 ring-line">
          We didn&apos;t find listings for what you shared in {result.borough}. 211 can help you look.
        </p>
      ) : (
        <ul className="space-y-3">
          {result.resources.map((r) => (
            <ResourceCard key={r.id} r={r} />
          ))}
        </ul>
      )}
      <p className="mt-3 text-sm leading-relaxed text-ink-faint">
        Programs have their own rules about who can use them. We can&apos;t tell you whether you qualify.
      </p>
    </div>
  );
}

function ResourceCard({ r }: { r: Resource }) {
  const badge =
    r.verification === "verified"
      ? { text: `Checked ${r.verifiedOn ?? ""}`.trim(), cls: "bg-ok-bg text-ok-ink" }
      : r.verification === "official_dataset"
        ? { text: r.providerLabel, cls: "bg-brand-50 text-brand-800" }
        : { text: "Sample listing", cls: "bg-ask-bg text-ask-ink" };
  return (
    <li className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-lg font-bold leading-snug">{r.name}</h3>
        <span className={`rounded-lg px-2 py-0.5 text-xs font-bold ${badge.cls}`}>{badge.text}</span>
      </div>
      <p className="mt-1.5 leading-relaxed text-ink-soft">{r.description}</p>
      <p className="mt-2 text-[0.95rem] leading-relaxed">
        <span className="font-semibold">How to start: </span>
        {r.howToStart}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <a
          href={r.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-900"
        >
          Visit official website
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <span className="text-sm text-ink-faint">
          Related to: {r.categories.map((c) => CATEGORIES[c as CategoryId].short).join(", ")}
        </span>
      </div>
    </li>
  );
}

function Fallback211() {
  return (
    <aside className="mt-5 flex gap-4 rounded-3xl bg-brand-50 p-5 ring-1 ring-brand-100">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-surface text-brand-700 ring-1 ring-brand-100">
        <Phone className="h-5 w-5" aria-hidden="true" />
      </span>
      <div>
        <p className="font-bold text-brand-900">{FALLBACK_211.title}</p>
        <p className="mt-1 leading-relaxed text-brand-900">{FALLBACK_211.body}</p>
        <a
          href={FALLBACK_211.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700 underline underline-offset-4"
        >
          {FALLBACK_211.urlLabel}
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </aside>
  );
}
