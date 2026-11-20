import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckFlow } from "@/components/flow/CheckFlow";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Check my care plan",
};

export default function CheckPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Suspense fallback={<div className="mx-auto min-h-[60vh] max-w-3xl px-5" aria-busy="true" />}>
          <CheckFlow />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
