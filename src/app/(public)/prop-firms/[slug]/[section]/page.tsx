// PURPOSE: Renders rule groups, challenge pricing, and offers inside firm profiles.
// INPUTS/OUTPUTS: Takes firm and section slugs. Exports static section params, metadata, and the section content.
// DEPENDS ON: Next.js, the program data, ProfileSections, ProfileSidebar, OfferCode, core UI, and glass-surface.
// USED BY: The firm profile section links and direct visits to those URLs.
// NOTES: The Mint Sky offer banner labels the sample coupon. Expanded terms and FAQ answers use neutral glass.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/core/button";
import { FAQ } from "@/components/ui/core/faq";
import { Icon } from "@/components/ui/core/icon";
import { OfferCode } from "../../offer-code";
import { ProfileSections } from "../../profile-sections";
import { ProfileSidebar } from "../../profile-sidebar";
import { reviewedDateLabel, reviewedOn } from "../../programs";
import { firmSections, getProgram, getProgramQuestions, type FirmProgram } from "../profile";

type SectionProps = { params: Promise<{ slug: string; section: string }> };
type SectionPropsWithProgram = { program: FirmProgram };

const descriptions = {
  details: "Evaluation rules, loss limits, and payout eligibility",
  challenges: "Challenge fees, account sizes, and profit targets",
  offers: "Listed challenge discounts and promo codes",
};

const resourceLayout = "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)] xl:gap-8";

export const dynamicParams = false;

export function generateStaticParams() {
  return firmSections.flatMap(({ segment }) => segment === null ? [] : [{ section: segment }]);
}

function getSection(section: string) {
  const match = firmSections.find(item => item.segment === section);
  if (!match || match.segment === null) notFound();
  return match;
}

export async function generateMetadata({ params }: SectionProps): Promise<Metadata> {
  const { slug, section } = await params;
  const { firm } = getProgram(slug);
  const { label, segment } = getSection(section);
  const title = `${firm} ${label.toLowerCase()}`;
  const description = `${descriptions[segment]} for ${firm}.`;
  const url = `/prop-firms/${slug}/${segment}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${title} — customplus`, description, url },
  };
}

function FirmRules({ program }: SectionPropsWithProgram) {
  return (
    <section aria-labelledby="firm-details-heading" className="space-y-5">
      <h2 id="firm-details-heading">Firm details</h2>
      <div className={resourceLayout}>
        <div className="min-w-0 space-y-7">
          <section aria-labelledby="key-terms-heading" className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 id="key-terms-heading">Key account terms</h3>
              <p className="text-xs text-muted">{program.plan} · {program.account}</p>
            </div>
            <dl className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
              {[
                ["Evaluation", program.evaluation],
                ["Maximum loss", program.loss],
                ["Trader share", program.share],
                ["Challenge fee", program.fee],
              ].map(([label, value]) => (
                <div key={label} className="glass-surface rounded-ui p-3.5">
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="mt-1.5 font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <ProfileSections program={program} variant="details" />

          <section aria-labelledby="faq" className="space-y-3">
            <h3 id="faq" className="scroll-mt-32">Quick answers</h3>
            <FAQ items={getProgramQuestions(program)} glassAnswers />
          </section>
        </div>

        <ProfileSidebar program={program} />
      </div>
    </section>
  );
}

function ChallengeAccounts({ program }: SectionPropsWithProgram) {
  return (
    <section aria-labelledby="challenge-accounts-heading" className="space-y-4">
      <h2 id="challenge-accounts-heading">Challenge accounts</h2>
      <div className="grid max-w-5xl items-start gap-4 md:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:gap-6">
        <article aria-labelledby="challenge-plan-heading" className="glass-surface min-w-0 space-y-4 rounded-ui p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 id="challenge-plan-heading">{program.plan}</h3>
            <span className="rounded-ui bg-ink/60 px-2 py-0.5 text-xs text-muted">{program.evaluation}</span>
          </div>
          <dl className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <dt className="text-xs text-muted">Account size</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums">{program.account}</dd>
            </div>
            <div className="text-right">
              <dt className="text-xs text-muted">Challenge fee</dt>
              <dd className="mt-1 text-xl font-semibold text-accent tabular-nums">{program.fee}</dd>
            </div>
          </dl>
          <Button href={program.termsUrl} arrow={false} className="w-full">Buy challenge</Button>
          <dl className="divide-y divide-line/70 rounded-ui bg-ink/60 px-3">
            {[
              ["Profit target", program.target],
              ["Maximum loss", program.loss],
              ["Minimum activity", program.minimumDays],
              ["Trader share", program.share],
              ["Payout eligibility", program.payout],
              ["Billing", program.billing],
            ].map(([label, value]) => (
              <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-2 py-2.5 text-sm">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </article>

        <section aria-labelledby="evaluation-notes-heading" className="glass-surface min-w-0 space-y-3 rounded-ui p-4 sm:p-5">
          <h3 id="evaluation-notes-heading">Evaluation notes</h3>
          <p className="text-muted">{program.evaluationNote}</p>
          <Button href={`/prop-firms/${program.slug}/details`} variant="outline" arrow={false}>View firm rules</Button>
          <p className="border-t border-line pt-3 text-xs text-muted">
            Terms checked <time dateTime={reviewedOn}>{reviewedDateLabel}</time>
          </p>
        </section>
      </div>
    </section>
  );
}

function FirmOffers({ program }: SectionPropsWithProgram) {
  const demoCode = "DEMO10";

  return (
    <section aria-labelledby="firm-offers-heading" className="space-y-4">
      <h2 id="firm-offers-heading">Offers</h2>
      <div className={resourceLayout}>
        <div className="min-w-0 space-y-5">
          <article aria-labelledby="example-offer-heading"
            className="glass-surface grid items-center gap-4 rounded-ui bg-linear-to-r from-accent-start/12 via-accent-end/5 to-transparent p-4 [--glass-blur:6px] [&]:border-accent/25 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-5">
            <div className="space-y-1.5">
              <p className="flex items-center gap-2 text-xs font-medium text-accent"><Icon name="tag" /> Demo offer</p>
              <h3 id="example-offer-heading" className="text-[length:var(--text-h2)]">10% off</h3>
              <p className="text-sm text-muted">Example coupon for {program.plan}. Layout preview only.</p>
            </div>
            <OfferCode code={demoCode} />
          </article>

          <section aria-labelledby="offer-details-heading" className="space-y-3">
            <h3 id="offer-details-heading">Offer details</h3>
            <p className="text-sm text-muted">customplus has no verified offers listed for {program.firm}.</p>
            <details className="group overflow-hidden rounded-ui border border-line bg-surface">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 font-medium focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
                <span>{program.plan} · {program.account}</span>
                <Icon name="down" className="shrink-0 text-muted group-open:rotate-180" />
              </summary>
              <dl className="glass-surface grid gap-3 p-4 [--glass-sheen:3%] [--glass-blur:6px] [&]:[border-width:1px_0_0] sm:grid-cols-3">
                <div><dt className="text-xs text-muted">Discount type</dt><dd className="mt-1 font-medium">Example purchase discount</dd></div>
                <div><dt className="text-xs text-muted">Code</dt><dd className="mt-1 font-mono">{demoCode}</dd></div>
                <div><dt className="text-xs text-muted">Availability</dt><dd className="mt-1 font-medium">Preview only</dd></div>
              </dl>
            </details>
          </section>
        </div>
        <ProfileSidebar program={program} />
      </div>
    </section>
  );
}

const sectionViews = {
  details: FirmRules,
  challenges: ChallengeAccounts,
  offers: FirmOffers,
};

export default async function FirmSectionPage({ params }: SectionProps) {
  const { slug, section } = await params;
  const { segment } = getSection(section);
  const View = sectionViews[segment];
  return <View program={getProgram(slug)} />;
}
