"use client";
import { Check } from "lucide-react";

export function ToggleChip({
  label,
  selected,
  onToggle,
  size = "md",
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
  size?: "md" | "sm";
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ring-1 transition-all duration-150 active:scale-[0.97] ${
        size === "md" ? "min-h-12 px-4 text-[0.95rem]" : "min-h-11 px-3.5 text-sm"
      } ${
        selected
          ? "bg-brand-700 text-white ring-brand-700 shadow-[0_4px_12px_-4px_rgb(23_90_82/0.5)]"
          : "bg-surface text-ink ring-line-strong hover:bg-brand-50 hover:ring-brand-300"
      }`}
    >
      {selected && <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
      {label}
    </button>
  );
}
