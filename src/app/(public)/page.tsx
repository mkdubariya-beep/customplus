// PURPOSE: Presents customplus's firm finder, offers, comparisons, and latest articles.
// INPUTS/OUTPUTS: Exports Home and canonical metadata. Renders the wider firm table above the main content gutter.
// DEPENDS ON: Card, FirmFinder, HeaderPageContent, OfferPlans, PostCard, the program catalog, and published Prisma posts.
// USED BY: Next.js App Router at the root path.
// NOTES: The comparison callout uses the shared glow card tone. The public layout supplies the header and footer.

import { Button } from "@/components/ui/core/button";
import { Card } from "@/components/ui/core/card";
import { Icon } from "@/components/ui/core/icon";
import { FirmFinder } from "@/components/ui/layout/firm-finder";
import { HeaderPageContent } from "@/components/ui/layout/homepage-content";
import { PostCard } from "./blog/post-card";
import { listPublishedPostPreviews } from "./blog/posts";
import { OfferPlans } from "./offers/offer-plans";
import { reviewedDateLabel, reviewedOn } from "./prop-firms/programs";

export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const resources = await listPublishedPostPreviews({ limit: 3 });

  return (
    <HeaderPageContent home={
      <div className="space-y-8 pb-8 sm:space-y-10 sm:pb-10">
        <FirmFinder />

        <div className="page-container space-y-8 sm:space-y-10">
          <section aria-labelledby="home-offers" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 id="home-offers">Challenge offers</h2>
                <p className="mt-1 text-xs text-muted">Prices checked <time dateTime={reviewedOn}>{reviewedDateLabel}</time>.</p>
              </div>
              <div className="flex flex-wrap items-center gap-x-4">
                <Button href="/offers#discount-codes" variant="text" arrow={false} className="text-muted"><Icon name="tag" /> Check discount codes</Button>
                <Button href="/offers" variant="text" className="text-accent">All offers</Button>
              </div>
            </div>
            <OfferPlans />
          </section>

          <Card tone="glow" role="region" aria-labelledby="home-compare" className="flex flex-wrap items-center justify-between gap-4 p-[var(--panel-padding)]">
            <div>
              <h2 id="home-compare">Compare challenge plans</h2>
              <p className="mt-1 text-muted">Put fees, evaluation rules, and payout terms side by side.</p>
            </div>
            <Button href="/compare" variant="outline" arrow={false}><Icon name="columns" /> Open comparison</Button>
          </Card>

          <section aria-labelledby="home-news" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="home-news">News &amp; guides</h2>
              <Button href="/blog" variant="text" className="text-accent">All articles</Button>
            </div>
            {resources.length ? (
              <ul className="grid list-none gap-3 p-0 md:grid-cols-3 md:gap-4">
                {resources.map(post => (
                  <li key={post.slug} className="min-w-0"><PostCard post={post} /></li>
                ))}
              </ul>
            ) : <p className="text-muted">No published posts yet.</p>}
          </section>
        </div>
      </div>
    } />
  );
}
