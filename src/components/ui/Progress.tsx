export function Progress({ step, total = 3, label }: { step: number; total?: number; label: string }) {
  return (
    <div className="mb-6 print:hidden">
      <div className="mb-2 flex items-center justify-between text-sm font-semibold">
        <span className="text-brand-700">
          Step {step} of {total}
        </span>
        <span className="text-ink-faint">{label}</span>
      </div>
      <div
        className="flex gap-1.5"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step}
        aria-label={`Step ${step} of ${total}`}
      >
        {Array.from({ length: total }, (_, i) => (
          <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
            <div
              className={`h-full rounded-full bg-brand-600 transition-all duration-500 ${i < step ? "w-full" : "w-0"}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
