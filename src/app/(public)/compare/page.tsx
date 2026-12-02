// PURPOSE: Presents the side-by-side prop firm comparison tool.
// INPUTS/OUTPUTS: Exports Compare metadata and the comparison page.
// DEPENDS ON: React Suspense, FirmComparison, and the program review date.
// USED BY: Compare navigation, firm profile actions, and links from Home and Offers.
// NOTES: Suspense isolates the optional selected firm URL parameter for static export.

import type { Metadata } from "next";
import { Suspense } from "react";
import { reviewedDateLabel, reviewedOn } from "../prop-firms/programs";
import { FirmComparison } from "./firm-comparison";

export const metadata: Metadata = {
  title: "Compare prop firms",
  description: "Compare prop firm challenge fees, evaluation rules, and payout requirements side by side.",
  alternates: { canonical: "/compare" },
};

export default function ComparePage() {
  return (
    <div className="page-container space-y-6 py-6 sm:space-y-8 sm:py-10">
      <header className="space-y-2">
        <h1 className="text-[length:var(--text-display)] leading-tight">Compare prop firms</h1>
        <p className="max-w-xl text-muted">Choose two programs to compare their fees, evaluation rules, and payout terms.</p>
      </header>
      <Suspense fallback={<p role="status" className="text-muted">Loading comparison…</p>}>
        <FirmComparison />
      </Suspense>
      <p className="text-xs text-muted">Terms checked <time dateTime={reviewedOn}>{reviewedDateLabel}</time>.</p>
    </div>
  );
}
