export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="10" className="fill-brand-700" />
      <path d="M6 21.5c3.2-6.2 6.5-9.3 10-9.3s6.8 3.1 10 9.3" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M11 17.2v4.3M16 15v6.5M21 17.2v4.3" stroke="#acd8cf" strokeWidth="2" strokeLinecap="round" />
      <path d="M5.5 21.5h21" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className="text-[1.15rem] font-bold tracking-tight text-ink">CareBridge</span>
    </span>
  );
}
