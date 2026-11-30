"use client";

import { PencilLine, ShieldCheck } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import type { PiiFinding } from "@/lib/privacy";
import { Button } from "../ui/Button";

/**
 * Pre-submission pause shown when the browser-side check finds something that
 * looks identifying. Nothing is sent while this is open, and nothing is sent
 * automatically afterwards — the patient chooses what to do.
 *
 * This is an ADDITIONAL safeguard only; it cannot detect every kind of
 * identifying information, and the copy says so.
 */
export function IdentifierCheck({
  findings,
  onEdit,
  onProceed,
}: {
  findings: PiiFinding[];
  onEdit: () => void;
  onProceed: () => void;
}) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-t`}
      aria-describedby={`${id}-d`}
      onCancel={(e) => {
        e.preventDefault();
        onEdit();
      }}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-4xl bg-surface p-0 text-ink shadow-lift backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6 sm:p-7">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ask-bg text-ask-ink ring-1 ring-ask-line">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 id={`${id}-t`} className="mt-4 text-2xl font-extrabold tracking-tight">
          Please check for identifying information
        </h2>
        <div id={`${id}-d`} className="mt-2 space-y-3 leading-relaxed text-ink-soft">
          <p>
            We noticed something that may identify you. For this prototype, please remove names, contact information,
            addresses, medical record numbers, or other identifying details before continuing.
          </p>
          <p className="rounded-2xl bg-canvas px-4 py-3 text-[0.95rem] ring-1 ring-line">
            <span className="font-semibold text-ink">What we noticed: </span>
            {findings.map((f) => f.label).join(", ")}
          </p>
          <p className="text-sm text-ink-faint">
            This check only looks for a few common patterns. It can&apos;t catch everything, so please also look for
            names and other details yourself. Nothing has been sent.
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-2">
          <Button onClick={onEdit} autoFocus>
            <PencilLine className="h-5 w-5" aria-hidden="true" />
            Go back and edit
          </Button>
          <Button variant="quiet" size="md" onClick={onProceed}>
            I&apos;ve checked — it isn&apos;t identifying
          </Button>
        </div>
      </div>
    </dialog>
  );
}
