import { ArrowRight, ClipboardList, Heart, MessagesSquare, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ButtonLink } from "@/components/ui/Button";
import { StatusPill } from "@/components/ui/StatusPill";

const STEPS = [
  {
    icon: ClipboardList,
    title: "Add your care plan",
    body: "Paste your instructions or describe them in your own words.",
  },
  {
    icon: Heart,
    title: "Tell us about your life",
    body: "Share anything that might make parts of the plan hard to do.",
  },
  {
    icon: MessagesSquare,
    title: "See what to ask and where to get help",
    body: "Get clear questions for your care team and people who may be able to help.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid max-w-5xl gap-10 px-5 pb-14 pt-6 sm:px-8 sm:pt-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-14">
          <div className="animate-fade-up">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-1.5 text-sm font-semibold text-brand-800 ring-1 ring-brand-100">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              For patients, in plain language
            </p>
            <h1 className="text-[2.6rem] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-6xl">
              Make your care plan <span className="text-brand-700">fit your life.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl">
              Tell us what your healthcare team recommended and what might make it difficult. CareBridge will help you
              organize what to discuss with your care team.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/check">
                Check my care plan
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/check?example=interacting-constraints" variant="secondary">
                Try an example
              </ButtonLink>
            </div>
            <p className="mt-5 text-sm text-ink-faint">Free · No account · Takes about 3 minutes</p>
          </div>

          <HeroPreview />
        </section>

        {/* How it works */}
        <section aria-labelledby="how" className="border-y border-line bg-surface/60">
          <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
            <h2 id="how" className="text-2xl font-bold tracking-tight sm:text-3xl">
              How it works
            </h2>
            <ol className="mt-8 grid gap-4 sm:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-3xl bg-surface p-6 shadow-card ring-1 ring-line">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                      <s.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-bold text-ink-faint">Step {i + 1}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-ink-soft">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* What it is / isn't */}
        <section aria-labelledby="why" className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
            <div>
              <h2 id="why" className="text-2xl font-bold tracking-tight sm:text-3xl">
                A good plan should also be a doable plan.
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-ink-soft">
                Work schedules, rides, costs, and caring for family can all get in the way. CareBridge helps you notice
                those things early — and gives you the words to bring them up, so your care team can help plan around
                your life.
              </p>
            </div>
            <ul className="grid gap-3 text-[1.02rem]">
              {[
                "We only use what you tell us. We don't guess based on who you are.",
                "We never change your treatment. Anything about medicine becomes a question for your care team.",
                "Local resources come from a checked list — never made up by AI.",
              ].map((t) => (
                <li key={t} className="flex gap-3 rounded-2xl bg-surface p-4 ring-1 ring-line">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                  <span className="leading-relaxed">{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside
            aria-label="Privacy and safety"
            className="mt-12 rounded-3xl bg-sunken p-5 text-[0.95rem] leading-relaxed text-ink-soft ring-1 ring-line sm:p-6"
          >
            <p>
              <strong className="text-ink">CareBridge does not provide medical advice or change your treatment.</strong>{" "}
              Please do not enter your name, date of birth, address, medical record number, or other identifying
              information.{" "}
              <Link href="/privacy" className="font-semibold text-brand-700 underline underline-offset-4">
                How we handle privacy
              </Link>
            </p>
          </aside>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function HeroPreview() {
  return (
    <div aria-hidden="true" className="relative animate-fade-up [animation-delay:120ms]">
      <div className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-brand-100/70 via-canvas to-talk-bg/70 blur-2xl" />
      <div className="rounded-4xl bg-surface p-5 shadow-lift ring-1 ring-line sm:p-6">
        <p className="text-sm font-bold text-ink-faint">Your Care Plan Check</p>
        <div className="mt-4 space-y-3">
          <PreviewRow step="Pick up your new medication" status="discuss" tags={["Cost"]} />
          <PreviewRow step="Take it once a day" status="workable" />
          <PreviewRow step="Come back in two weeks" status="discuss" tags={["Work schedule", "Getting there"]} />
        </div>
        <div className="mt-4 rounded-2xl bg-brand-50 p-4 ring-1 ring-brand-100">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-700">A question to ask</p>
          <p className="mt-1 font-semibold leading-snug text-brand-900">
            “Are evening, weekend, or virtual appointments available?”
          </p>
        </div>
      </div>
    </div>
  );
}

function PreviewRow({ step, status, tags = [] }: { step: string; status: "workable" | "discuss"; tags?: string[] }) {
  return (
    <div className="rounded-2xl bg-canvas p-4 ring-1 ring-line">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">{step}</p>
        <StatusPill status={status} className="!text-xs" />
      </div>
      {tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <span key={t} className="rounded-lg bg-surface px-2 py-0.5 text-xs font-semibold text-ink-soft ring-1 ring-line">
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
