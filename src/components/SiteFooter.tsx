import Link from "next/link";
import { LogoMark } from "./ui/Logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line print:hidden">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-8 text-sm text-ink-faint sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-2.5">
          <LogoMark className="h-6 w-6" />
          <span>
            LivedCare is a prototype that helps you prepare for conversations with your care team. It does not give
            medical advice or change your treatment. In an emergency, call 911.
          </span>
        </div>
        <nav aria-label="Footer" className="flex shrink-0 gap-5 whitespace-nowrap font-semibold">
          <Link href="/privacy" className="hover:text-ink">Privacy</Link>
          <Link href="/evaluation" className="hover:text-ink">How we test</Link>
        </nav>
      </div>
    </footer>
  );
}
