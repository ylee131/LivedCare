import { Ban, Database, EyeOff, KeyRound, Lock, UserX } from "lucide-react";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Privacy" };

const POINTS = [
  {
    icon: UserX,
    title: "No accounts",
    body: "You never sign up or log in. We don't know who you are.",
  },
  {
    icon: Database,
    title: "Nothing is saved",
    body: "There is no database. What you type stays in your browser tab while you use it. When you close or refresh the page, it's gone.",
  },
  {
    icon: EyeOff,
    title: "No tracking of what you write",
    body: "We don't log what you type, and we don't send it to analytics or advertising tools.",
  },
  {
    icon: Lock,
    title: "How the AI part works",
    body: "To build your Care Plan Check, what you typed is sent securely to an AI service (Anthropic's Claude) and the result comes straight back to you. Before it is sent, we try to remove things like phone numbers, emails, and dates. Anthropic's own data policies apply to that request.",
  },
  {
    icon: KeyRound,
    title: "Your ZIP code",
    body: "If you choose to enter a ZIP code, it's used only to look up nearby resources and is not saved. We never ask for your street address.",
  },
  {
    icon: Ban,
    title: "Not for protected health information",
    body: "CareBridge is a prototype. It is not designed to hold protected health information. Please don't enter your name, date of birth, address, medical record number, insurance ID, or anything else that identifies you.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5 pb-16 pt-4 sm:px-8 sm:pt-8">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Privacy, in plain language</h1>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          CareBridge is built to need as little information as possible. Here is exactly what happens to what you share.
        </p>
        <ul className="mt-8 space-y-3">
          {POINTS.map((p) => (
            <li key={p.title} className="flex gap-4 rounded-3xl bg-surface p-5 ring-1 ring-line">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                <p.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold">{p.title}</h2>
                <p className="mt-1 leading-relaxed text-ink-soft">{p.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-8 rounded-3xl bg-sunken p-5 leading-relaxed text-ink-soft ring-1 ring-line">
          <h2 className="font-bold text-ink">What CareBridge is not</h2>
          <p className="mt-1">
            CareBridge does not provide medical advice, diagnose, or change your treatment. It helps you prepare
            questions for your care team. If you think you are having a medical emergency, call 911.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
