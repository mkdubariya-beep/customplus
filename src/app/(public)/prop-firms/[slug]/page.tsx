// PURPOSE: Renders a reading layout with a contents rail, at-a-glance facts, program panels, and quick answers.
// INPUTS/OUTPUTS: Takes a firm slug and exports overview metadata and page content.
// DEPENDS ON: Next.js, the program lookup, ProfileSections, ProfileSidebar, SectionIndex, FAQ, and glass-surface.
// USED BY: The Overview link, directory listings, site search, and the base firm route.
// NOTES: The contents rail starts at 1280px. The overview grid and open answers use neutral glass.

import type { Metadata } from "next";
import { FAQ } from "@/components/ui/core/faq";
import { SectionIndex } from "@/components/ui/core/section-index";
import { ProfileSections } from "../profile-sections";
import { ProfileSidebar } from "../profile-sidebar";
import { getProgram, getProgramQuestions } from "./profile";

type ProfileProps = { params: Promise<{ slug: string }> };

const contents = [
  { id: "program-overview", label: "Program overview" },
  { id: "account-rules", label: "Account rules" },
  { id: "faq", label: "Quick answers" },
];

export async function generateMetadata({ params }: ProfileProps): Promise<Metadata> {
  const { slug } = await params;
  const { firm, plan, account } = getProgram(slug);
  const title = `${firm} program details`;
  const description = `Fees, evaluation rules, and payout eligibility for the ${account} ${plan} account at ${firm}.`;
  const url = `/prop-firms/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${title} — customplus`, description, url },
  };
}

export default async function FirmOverviewPage({ params }: ProfileProps) {
  const { slug } = await params;
  const program = getProgram(slug);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)] xl:grid-cols-[10rem_minmax(0,1fr)_minmax(17rem,20rem)] xl:gap-8">
      <SectionIndex sections={contents} className="hidden xl:block" />

      <div className="min-w-0 space-y-8">
        <section aria-labelledby="program-overview" className="space-y-4">
          <h2 id="program-overview" className="scroll-mt-32">Program overview</h2>
          <p className="max-w-prose text-[15px] leading-7 text-muted">
            The {program.plan} evaluation at {program.firm} covers {program.market}. These terms apply to the {program.account} account.
          </p>
          <dl className="glass-surface grid grid-cols-2 overflow-hidden rounded-ui [--glass-sheen:3%] [--glass-blur:6px]">
            {[
              ["Starting account size", program.account],
              ["Evaluation format", program.evaluation],
              ["Entry fee", program.fee],
              ["Trader share", program.share],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0 border-line p-3.5 odd:border-e [&:nth-child(-n+2)]:border-b sm:p-4">
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="mt-1 text-base font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="account-rules" className="space-y-3">
          <h2 id="account-rules" className="scroll-mt-32">Account rules</h2>
          <ProfileSections key={program.slug} program={program} />
        </section>

        <section aria-labelledby="faq" className="space-y-3">
          <h2 id="faq" tabIndex={-1} className="scroll-mt-32">Quick answers</h2>
          <FAQ items={getProgramQuestions(program)} glassAnswers />
        </section>
      </div>

      <ProfileSidebar program={program} />
    </div>
  );
}
