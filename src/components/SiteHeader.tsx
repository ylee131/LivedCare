import Link from "next/link";
import { Logo } from "./ui/Logo";

export function SiteHeader() {
  return (
    <header className="print:hidden">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
        <Link href="/" className="rounded-xl" aria-label="CareBridge home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 text-[0.95rem] font-semibold">
          <Link href="/privacy" className="rounded-xl px-3 py-2 text-ink-soft hover:bg-sunken hover:text-ink">
            Privacy
          </Link>
          <Link
            href="/check"
            className="hidden rounded-xl bg-brand-50 px-4 py-2 text-brand-800 ring-1 ring-brand-100 hover:bg-brand-100 sm:inline-flex"
          >
            Check my plan
          </Link>
        </nav>
      </div>
    </header>
  );
}
