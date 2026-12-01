"use client";

import { ArrowRight, MapPin, MessageCircleQuestion, Users, type LucideIcon } from "lucide-react";

interface Pathway {
  id: string;
  icon: LucideIcon;
  title: string;
  body: string;
  meta?: string;
  tone: "brand" | "warm";
  onSelect: () => void;
}

/**
 * Three equally prominent next steps after the map. Each leads back to people
 * or verified information — none of them changes the care plan.
 */
export function NextSteps({
  questionCount,
  roleCount,
  showSupport = true,
  onAsk,
  onPeople,
  onSupport,
}: {
  questionCount: number;
  roleCount: number;
  /** Only when a concern suits community or social-service help. */
  showSupport?: boolean;
  onAsk: () => void;
  onPeople: () => void;
  onSupport: () => void;
}) {
  const pathways: Pathway[] = [
    {
      id: "ask",
      icon: MessageCircleQuestion,
      title: "Ask my care team",
      body: "See questions based on what I shared.",
      meta: questionCount ? `${questionCount} ${questionCount === 1 ? "question" : "questions"} ready` : undefined,
      tone: "brand",
      onSelect: onAsk,
    },
    ...(roleCount
      ? [
          {
            id: "people",
            icon: Users,
            title: "Find the right person",
            body: "See which healthcare team members may be able to help.",
            meta: `${roleCount} ${roleCount === 1 ? "role" : "roles"} to ask about`,
            tone: "brand" as const,
            onSelect: onPeople,
          },
        ]
      : []),
    ...(!showSupport ? [] : [{
      id: "support",
      icon: MapPin,
      title: "Find support",
      body: "Explore resource listings related to what you shared — or talk to a person.",
      meta: "Uses your ZIP code and support topics, not the text you entered",
      tone: "warm" as const,
      onSelect: onSupport,
    }]),
  ];

  return (
    <section aria-labelledby="next-title" className="scroll-mt-24 lg:scroll-mt-8">
      <p className="text-sm font-bold text-brand-700">Prepare for your conversation</p>
      <h2 id="next-title" className="mt-1 text-2xl font-bold tracking-tight sm:text-[1.7rem]">
        Your next steps
      </h2>
      <ul className={`mt-5 grid gap-3 ${pathways.length === 3 ? "md:grid-cols-3" : pathways.length === 2 ? "md:grid-cols-2" : "md:grid-cols-1"}`}>
        {pathways.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={p.onSelect}
              className={`group flex h-full w-full flex-col items-start rounded-3xl p-5 text-left shadow-card ring-1 transition hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.99] ${
                p.tone === "warm" ? "bg-surface ring-talk-line" : "bg-surface ring-line"
              }`}
            >
              <span
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ring-1 ${
                  p.tone === "warm" ? "bg-talk-bg text-talk-ink ring-talk-line" : "bg-brand-50 text-brand-700 ring-brand-100"
                }`}
              >
                <p.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="mt-4 text-lg font-bold leading-snug">{p.title}</span>
              <span className="mt-1 leading-relaxed text-ink-soft">{p.body}</span>
              <span className="mt-auto flex w-full items-center justify-between gap-2 pt-4 text-sm font-bold">
                <span className={p.tone === "warm" ? "text-talk-ink" : "text-brand-700"}>{p.meta}</span>
                <ArrowRight
                  className={`h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                    p.tone === "warm" ? "text-talk-ink" : "text-brand-700"
                  }`}
                  aria-hidden="true"
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
