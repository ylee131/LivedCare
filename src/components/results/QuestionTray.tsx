"use client";

import { ArrowDown, NotebookPen } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * A small floating reminder of how many questions are ready. Appears once the
 * hero has scrolled away, hides while the questions or summary are on screen,
 * and gives a gentle bounce whenever a new question is added.
 */
export function QuestionTray({ count, heroId }: { count: number; heroId: string }) {
  const [pastHero, setPastHero] = useState(false);
  const [targetVisible, setTargetVisible] = useState(false);
  const [bump, setBump] = useState(false);
  const prev = useRef(count);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    const targets = ["ask", "summary"].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const visible = new Set<Element>();
    const heroObs = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting && e.boundingClientRect.top < 0));
    const targetObs = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setTargetVisible(visible.size > 0);
    });
    if (hero) heroObs.observe(hero);
    targets.forEach((t) => targetObs.observe(t));
    return () => {
      heroObs.disconnect();
      targetObs.disconnect();
    };
  }, [heroId]);

  useEffect(() => {
    if (count > prev.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 600);
      prev.current = count;
      return () => clearTimeout(t);
    }
    prev.current = count;
  }, [count]);

  const show = count > 0 && pastHero && !targetVisible;

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] transition-all duration-300 lg:hidden print:hidden ${
        show ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      }`}
      aria-hidden={!show}
    >
      <a
        href="#ask"
        tabIndex={show ? 0 : -1}
        className={`inline-flex min-h-12 items-center gap-2.5 rounded-full bg-ink py-2 pl-2.5 pr-5 font-semibold text-white shadow-lift transition-transform ${
          show ? "pointer-events-auto" : "pointer-events-none"
        } ${bump ? "scale-105" : "scale-100"}`}
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-500">
          <NotebookPen className="h-4 w-4" aria-hidden="true" />
        </span>
        {count} {count === 1 ? "question" : "questions"} ready
        <ArrowDown className="h-4 w-4 opacity-70" aria-hidden="true" />
      </a>
    </div>
  );
}
