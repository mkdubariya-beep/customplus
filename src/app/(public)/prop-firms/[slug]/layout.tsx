// PURPOSE: Keeps the firm identity, section navigation, and related profiles shared across the firm routes.
// INPUTS/OUTPUTS: Takes a firm slug and a section page. Exports static firm params and the shared layout.
// DEPENDS ON: Next.js, the program catalog, ProfileNavigation, FirmDetails, ProfileActions, SaveFirmButton, and glass-surface.
// USED BY: /prop-firms/[slug]/ and its section pages.
// NOTES: The shared layout keeps the signed-in member's persisted save state across sections.

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/core/breadcrumbs";
import { Icon } from "@/components/ui/core/icon";
import { SaveFirmButton } from "@/components/saved-firm-button";
import { FirmDetails } from "../firm-details";
import { ProfileActions } from "../profile-actions";
import { ProfileNavigation } from "../profile-navigation";
import { programs } from "../programs";
import { firmSections, getProgram } from "./profile";

export const dynamicParams = false;

export function generateStaticParams() {
  return programs.map(({ slug }) => ({ slug }));
}

export default async function FirmLayout({ params, children }: {
  params: Promise<{ slug: string }>;
  children: ReactNode;
}) {
  const { slug } = await params;
  const program = getProgram(slug);

  return (
    <div className="page-container pb-10">
      <Breadcrumbs items={[{ label: "Prop firm directory", href: "/prop-firms" }, { label: program.firm }]} />
      <article className="mt-5 space-y-5 sm:mt-6">
        <header
          className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2 pb-1 min-[360px]:gap-x-3 sm:gap-x-5 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-y-3"
          data-profile-title="firm-summary"
        >
          <div className={`glass-surface col-start-1 row-start-1 grid size-[76px] place-items-center overflow-hidden rounded-ui text-3xl font-semibold text-accent [--glass-opacity:6%] [--glass-sheen:3%] [--glass-blur:6px] min-[360px]:size-[88px] sm:size-[104px] lg:size-28 ${program.company ? "md:row-span-2" : ""}`}>
            {program.logo ? (
              <Image
                src={program.logo}
                alt=""
                width={112}
                height={112}
                className={`size-full object-contain ${program.slug === "the5ers" ? "p-[12%]" : ""}`}
              />
            ) : <span aria-hidden="true">{program.firm[0]}</span>}
          </div>
          <div className="col-start-2 row-start-1 min-w-0 md:contents">
            <div className="min-w-0 md:col-start-2 md:row-start-1 md:self-center">
              <div className="flex items-center gap-1">
                <h1 className="min-w-0 text-[28px] font-semibold leading-[1.1] tracking-[-0.035em] wrap-anywhere sm:text-[30px] md:leading-tight">{program.firm}</h1>
                <div className="flex shrink-0 items-center max-md:h-0">
                  <SaveFirmButton slug={program.slug} />
                </div>
              </div>
              <p className="mt-0.5 text-[13px] leading-[18px] text-muted md:mt-1.5 md:leading-5">
                {program.plan}{" "}
                <span aria-hidden="true" className="mx-1">·</span>{" "}
                {program.market}
              </p>
            </div>

            {program.company && <FirmDetails key={program.slug} company={program.company} />}
          </div>
          <div className="col-span-2 md:col-start-3 md:col-end-4 md:row-start-1 md:justify-self-end md:self-center">
            <ProfileActions firm={program.firm} slug={program.slug} programUrl={program.termsUrl} />
          </div>
        </header>

        <ProfileNavigation slug={slug} sections={firmSections} />

        {children}

        <section aria-labelledby="other-firms" className="space-y-3 border-t border-line pt-5">
          <h2 id="other-firms" className="text-[length:var(--text-h3)]">Other firm profiles</h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {programs.filter(other => other.slug !== slug).map(other => (
              <li key={other.slug}>
                <Link href={`/prop-firms/${other.slug}`} className="glass-surface flex h-full min-w-0 items-center gap-3 rounded-ui p-3 hover:border-accent/50">
                  <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-ui bg-ink font-semibold text-accent">
                    {other.logo ? (
                      <Image
                        src={other.logo}
                        alt=""
                        width={36}
                        height={36}
                        className={`size-full object-contain ${other.slug === "the5ers" ? "p-[12%]" : ""}`}
                      />
                    ) : <span aria-hidden="true">{other.firm[0]}</span>}
                  </span>
                  <span className="flex-1"><span className="block font-semibold">{other.firm}</span><span className="block text-xs text-muted">{other.market}</span></span>
                  <Icon className="text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
