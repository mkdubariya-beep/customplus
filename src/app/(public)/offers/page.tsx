// PURPOSE: Lists prop firm challenge offers and the status of discount codes.
// INPUTS/OUTPUTS: Exports Offers metadata and a static page with the catalog's challenge prices.
// DEPENDS ON: OfferPlans, Button, glass-surface, and the reviewed date in the program catalog.
// USED BY: Offers, Coupon codes, search, and the Home page.
// NOTES: Only verified discount codes belong in the discount section.

import type { Metadata } from "next";
import { Button } from "@/components/ui/core/button";
import { reviewedDateLabel, reviewedOn } from "../prop-firms/programs";
import { OfferPlans } from "./offer-plans";

export const metadata: Metadata = {
  title: "Prop firm offers and discount codes",
  description: "Browse prop firm challenge offers, published fees, and discount code availability.",
  alternates: { canonical: "/offers" },
};

export default function OffersPage() {
  return (
    <div className="page-container space-y-8 py-6 sm:space-y-10 sm:py-10">
      <header className="space-y-3">
        <h1 className="text-[length:var(--text-display)] leading-tight">Offers &amp; discounts</h1>
        <p className="max-w-2xl text-muted">Browse challenge prices and check discount code availability.</p>
      </header>

      <section id="discount-codes" aria-labelledby="discount-heading" className="glass-surface scroll-mt-32 rounded-ui p-4 sm:p-5">
        <h2 id="discount-heading">Discount codes</h2>
        <p className="mt-2 text-muted">No verified discount codes are listed right now.</p>
      </section>

      <section aria-labelledby="challenge-offers-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="challenge-offers-heading">Challenge offers</h2>
            <p className="mt-1 text-xs text-muted">Prices checked <time dateTime={reviewedOn}>{reviewedDateLabel}</time>.</p>
          </div>
          <Button href="/compare" variant="outline" arrow={false}>Compare programs</Button>
        </div>
        <OfferPlans />
      </section>
    </div>
  );
}
