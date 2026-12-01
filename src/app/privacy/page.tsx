import { ArrowRight, Ban, Database, Eye, KeyRound, Lock, MapPin, ScanSearch, Server, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Privacy" };

/*
 * Every statement on this page should match the implementation. Before
 * changing code that touches patient text, logging, storage, or third
 * parties, update this page too. Do not add claims (e.g. "HIPAA compliant",
 * "never stored anywhere", "deleted immediately") that the implementation
 * and the operator's agreements don't actually support.
 */

const FLOW = [
  {
    title: "In your browser",
    body: "What you type stays in this browser tab's memory while you use LivedCare. Before you continue, the page checks for a few obvious identifying patterns and pauses if it finds one.",
  },
  {
    title: "On LivedCare's server",
    body: "When you ask for your Care Plan Check, your text is sent over an encrypted (HTTPS) connection. The server removes text that matches common identifying patterns (like emails and phone numbers), then sends it to Anthropic.",
  },
  {
    title: "At Anthropic",
    body: "Anthropic's Claude API processes the text and returns a structured result. Anthropic is the AI processor for this prototype.",
  },
  {
    title: "Back to you",
    body: "LivedCare's safety checks review the result, and it's sent back to your browser. LivedCare does not save it to a database.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5 pb-16 pt-4 sm:px-8 sm:pt-8">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How your information is handled</h1>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          We respect that health information is sensitive. Here is exactly what LivedCare does with what you enter —
          and what it doesn&apos;t do.
        </p>

        <div className="mt-6 rounded-3xl bg-brand-50 p-5 ring-1 ring-brand-100 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-brand-900">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            The short version
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed text-brand-900">
            <li>LivedCare is a prototype. Please use only synthetic or de-identified information.</li>
            <li>
              It is not intended for protected health information (PHI). LivedCare has not been evaluated for HIPAA
              compliance.
            </li>
            <li>What you enter is sent to Anthropic&apos;s API to create your Care Plan Check.</li>
            <li>
              LivedCare does not create an account or intentionally persist your Care Plan Check in its own database.
            </li>
            <li>LivedCare helps you prepare for a conversation. It does not give medical advice or change your treatment.</li>
          </ul>
        </div>

        <Section icon={<ArrowRight className="h-5 w-5" aria-hidden="true" />} title="What happens to what you type">
          <ol className="space-y-3">
            {FLOW.map((f, i) => (
              <li key={f.title} className="flex gap-4 rounded-2xl bg-surface p-4 ring-1 ring-line">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-700 text-sm font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-bold">{f.title}</h3>
                  <p className="mt-0.5 leading-relaxed text-ink-soft">{f.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">
            On copies of LivedCare where live AI isn&apos;t set up, nothing is sent to Anthropic and a Care Plan Check
            can&apos;t be made.
          </p>
        </Section>

        <Section icon={<Server className="h-5 w-5" aria-hidden="true" />} title="Anthropic, the AI processor">
          <p>
            LivedCare uses Anthropic&apos;s Claude API to organize what you share. Anthropic receives the text of your
            care plan and what you wrote about your life (after LivedCare&apos;s automatic removal step), plus the
            topics you chose and how confident you feel. It does not receive your ZIP code.
          </p>
          <p>
            How Anthropic handles API data — including how long it is kept — is governed by Anthropic&apos;s own
            policies and its agreement with whoever runs this copy of LivedCare, not by LivedCare.{" "}
            <a
              href="https://www.anthropic.com/legal/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-700 underline underline-offset-4"
            >
              Read Anthropic&apos;s privacy policy<span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
        </Section>

        <Section icon={<Database className="h-5 w-5" aria-hidden="true" />} title="What LivedCare stores — and doesn't">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-ink">No accounts and no LivedCare database.</strong> LivedCare doesn&apos;t
              intentionally persist your submission or your Care Plan Check.
            </li>
            <li>
              <strong className="text-ink">No logging of what you type.</strong> LivedCare&apos;s code doesn&apos;t
              write your text to its logs. If something goes wrong, it logs only the type of error.
            </li>
            <li>
              <strong className="text-ink">Standard hosting logs.</strong> Like most websites, the platform that hosts
              LivedCare may keep basic technical records of requests (such as the time, the page, and a network
              address). LivedCare doesn&apos;t add what you type to them.
            </li>
            <li>
              <strong className="text-ink">A short-lived usage limit.</strong> To prevent overuse, the server keeps a
              temporary counter in memory, keyed by a scrambled version of your network address. It isn&apos;t written
              to disk and doesn&apos;t include anything you type.
            </li>
            <li>
              <strong className="text-ink">One small note in your browser.</strong> Your browser remembers, for this
              tab only, that you&apos;ve seen the &ldquo;Before you continue&rdquo; screen. No health information is
              stored there.
            </li>
            <li>
              <strong className="text-ink">No analytics or ads.</strong> LivedCare doesn&apos;t send what you type to
              analytics or advertising tools.
            </li>
            <li>
              <strong className="text-ink">Your copies are yours.</strong> If you print, save as PDF, or copy your
              questions, that copy is on your device and is yours to keep private.
            </li>
          </ul>
        </Section>

        <Section icon={<ScanSearch className="h-5 w-5" aria-hidden="true" />} title="Checks for identifying information">
          <p>LivedCare uses two automatic checks, in addition to asking you not to enter identifying information:</p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong className="text-ink">In your browser, before sending:</strong> if your text looks like it
              contains an email, phone number, ID or record number, date, street address, or &ldquo;my name is…&rdquo;,
              LivedCare pauses and asks you to review it. Nothing is sent until you choose what to do.
            </li>
            <li>
              <strong className="text-ink">On the server:</strong> text matching those patterns is replaced with
              &ldquo;[removed]&rdquo; before anything is sent to Anthropic.
            </li>
          </ul>
          <p className="rounded-2xl bg-ask-bg px-4 py-3 text-ask-ink ring-1 ring-ask-line">
            These checks are an extra safeguard only. They look for a few common patterns and{" "}
            <strong>cannot detect every kind of identifying information</strong> — for example, most names, unusual
            formats, or combinations of details. Please leave identifying information out yourself.
          </p>
        </Section>

        <Section icon={<MapPin className="h-5 w-5" aria-hidden="true" />} title="Your ZIP code">
          <p>
            Entering a ZIP code is optional and only happens after your Care Plan Check. It&apos;s sent to
            LivedCare&apos;s server only to look up resource listings. It isn&apos;t sent to Anthropic or stored by
            LivedCare. We never ask for a street address.
          </p>
          <p>
            Along with your ZIP code, LivedCare sends the types of concerns found and a few fixed topic labels (for
            example &ldquo;rent or eviction&rdquo;) that your browser picks out from your words. Your own words are not
            sent for this lookup. Links to other organizations open their websites; LivedCare doesn&apos;t send them
            your ZIP code or anything you wrote. Those sites have their own privacy practices.
          </p>
        </Section>

        <Section icon={<Lock className="h-5 w-5" aria-hidden="true" />} title="Security">
          <p>
            Connections to LivedCare (at an https:// address) and from LivedCare to Anthropic are encrypted in transit.
            Anthropic API keys are kept on the server and never sent to your browser.
          </p>
        </Section>

        <Section icon={<Eye className="h-5 w-5" aria-hidden="true" />} title="What LivedCare is for">
          <p>
            LivedCare helps you notice what may make a care plan hard to carry out, organize your concerns, and prepare
            questions for your healthcare team. It does not diagnose, prescribe, decide whether a plan is right for you,
            or replace a healthcare professional. Using it doesn&apos;t create a medical relationship. In an
            emergency, call 911.
          </p>
        </Section>

        <Section icon={<Ban className="h-5 w-5" aria-hidden="true" />} title="What we don't claim">
          <p>
            LivedCare does not claim to be HIPAA compliant, &ldquo;completely private&rdquo;, or that information is
            never stored anywhere or deleted immediately. Those depend on systems and agreements outside this
            prototype.
          </p>
        </Section>

        <div className="mt-10 flex flex-col gap-3 rounded-3xl bg-surface p-5 ring-1 ring-line sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 font-semibold">
            <KeyRound className="h-5 w-5 text-brand-600" aria-hidden="true" />
            Ready to prepare for your conversation?
          </p>
          <Link
            href="/check"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-brand-700 px-5 font-semibold text-white hover:bg-brand-800"
          >
            Check my care plan
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-700">{icon}</span>
        {title}
      </h2>
      <div className="mt-3 space-y-3 leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}
