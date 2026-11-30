"use client";

import { Check, MapPin, MessagesSquare, NotebookPen, Route, Wand2, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";

export interface JourneyItem {
  /** id of the section element to scroll to */
  id: string;
  label: string;
  short: string;
  icon: LucideIcon;
  /** Amber "action / support" accent (used only for where to get help). */
  action?: boolean;
}

export const JOURNEY_ICONS = { Route, Wand2, MessagesSquare, MapPin, NotebookPen };

/** Smooth scrolling, unless the patient prefers reduced motion. */
export function scrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined") return "auto";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

/**
 * Which section is "current": the last one whose top has passed a line ~30% down
 * the viewport. Scroll-position based (rAF-throttled) so it stays stable while
 * sections grow and shrink.
 */
function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      let current: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // At the very bottom, the last section is current even if it never reaches the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = ids[ids.length - 1] ?? current;
      setActive(current ?? ids[0] ?? null);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ids]);
  return active;
}

function go(e: MouseEvent<HTMLAnchorElement>, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  // Move focus for keyboard and screen-reader users without a second jump.
  const heading = el.querySelector<HTMLElement>("h2");
  if (heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }
  history.replaceState(null, "", `#${id}`);
}

/**
 * Desktop: a slim, sticky "where am I" rail beside the detailed results.
 * Visited sections get a check, the current one a soft sage highlight.
 */
export function JourneyRail({ items }: { items: JourneyItem[] }) {
  const ids = items.map((i) => i.id);
  const stableIds = useStable(ids);
  const active = useActiveSection(stableIds);
  const activeIndex = Math.max(0, items.findIndex((i) => i.id === active));

  return (
    <nav aria-label="Your Care Plan Check" className="sticky top-8 hidden self-start lg:block">
      <p className="px-3 text-xs font-bold uppercase tracking-[0.12em] text-ink-faint">Your care plan</p>
      <ol className="relative mt-3">
        {items.map((item, i) => {
          const isActive = i === activeIndex;
          const done = i < activeIndex;
          return (
            <li key={item.id} className="relative">
              {i < items.length - 1 && (
                <span
                  className={`absolute left-[1.45rem] top-9 h-[calc(100%-1.75rem)] w-px ${done ? "bg-brand-300" : "bg-line-strong"}`}
                  aria-hidden="true"
                />
              )}
              <a
                href={`#${item.id}`}
                onClick={(e) => go(e, item.id)}
                aria-current={isActive ? "location" : undefined}
                className={`group relative flex min-h-11 items-center gap-3 rounded-2xl px-3 py-2 text-[0.95rem] font-semibold transition-colors ${
                  isActive ? "bg-brand-50 text-brand-900 ring-1 ring-brand-100" : "text-brand-800/80 hover:bg-sunken hover:text-brand-900"
                }`}
              >
                <span
                  className={`relative grid h-6 w-6 shrink-0 place-items-center rounded-full ring-1 transition-colors ${
                    done
                      ? item.action
                        ? "bg-talk-dot text-white ring-talk-dot"
                        : "bg-brand-600 text-white ring-brand-600"
                      : isActive
                        ? item.action
                          ? "bg-talk-bg text-talk-ink ring-talk-dot"
                          : "bg-surface text-brand-700 ring-brand-500"
                        : item.action
                          ? "bg-surface text-talk-ink ring-talk-line"
                          : "bg-surface text-ink-faint ring-line-strong"
                  }`}
                  aria-hidden="true"
                >
                  {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <item.icon className="h-3.5 w-3.5" />}
                </span>
                <span className="leading-snug">{item.label}</span>
                <span className="sr-only">{done ? "(viewed)" : isActive ? "(you are here)" : ""}</span>
              </a>
            </li>
          );
        })}
      </ol>
      <p className="mt-6 border-t border-line px-3 pt-4 text-xs leading-relaxed text-ink-faint">
        A conversation guide, not medical advice. Your care team makes medical decisions with you.
      </p>
    </nav>
  );
}

/**
 * Phones and tablets: a compact sticky row of section links instead of a sidebar.
 * Scrolls sideways if needed; the current section stays in view.
 */
export function JourneyBar({ items }: { items: JourneyItem[] }) {
  const ids = items.map((i) => i.id);
  const stableIds = useStable(ids);
  const active = useActiveSection(stableIds);
  const rowRef = useRef<HTMLOListElement>(null);

  // Keep the active chip visible inside the row (scroll the row only, never the page).
  useEffect(() => {
    const row = rowRef.current;
    const chip = row?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!row || !chip) return;
    const left = chip.offsetLeft - 16;
    const right = chip.offsetLeft + chip.offsetWidth + 16;
    if (left < row.scrollLeft) row.scrollTo({ left, behavior: scrollBehavior() });
    else if (right > row.scrollLeft + row.clientWidth) row.scrollTo({ left: right - row.clientWidth, behavior: scrollBehavior() });
  }, [active]);

  return (
    <nav
      aria-label="Your Care Plan Check"
      className="-mx-5 mb-6 border-b border-line bg-canvas px-1 sm:-mx-8 lg:hidden"
    >
      <ol ref={rowRef} className="relative flex gap-1.5 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:px-7">
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <li key={item.id} className="shrink-0">
              <a
                href={`#${item.id}`}
                data-id={item.id}
                onClick={(e) => go(e, item.id)}
                aria-current={isActive ? "location" : undefined}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? item.action
                      ? "bg-talk-bg text-talk-ink ring-1 ring-talk-line"
                      : "bg-brand-50 text-brand-900 ring-1 ring-brand-200"
                    : "text-ink-soft hover:bg-sunken hover:text-ink"
                }`}
              >
                <item.icon className={`h-4 w-4 ${item.action ? "text-talk-ink" : ""}`} aria-hidden="true" />
                {item.short}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Keep the same array identity while its contents are unchanged (avoids re-subscribing every render). */
function useStable(ids: string[]): string[] {
  const key = ids.join("|");
  return useMemo(() => (key ? key.split("|") : []), [key]);
}
