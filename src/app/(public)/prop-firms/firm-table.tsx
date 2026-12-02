// PURPOSE: Renders the homepage prop firm table as glass shelves directly on the page canvas.
// INPUTS/OUTPUTS: Takes matching programs and renders program facts, separate country and years columns, TP Rating, and firm links.
// DEPENDS ON: Next.js Image and Link, Fontsource JetBrains Mono, programs.ts, program-search.ts, and glass-surface.
// USED BY: The homepage FirmFinder component.
// NOTES: Rows use the rank wash for their sheen. Allocation bars use the catalog scale. An empty table shows advice for both name searches and filters.

import "@fontsource/jetbrains-mono/latin-500.css";
import Image from "next/image";
import Link from "next/link";
import { CheckboxField } from "@/components/ui/core/checkbox";
import { comparisonReviewedOn, programs } from "./programs";
import type { findPrograms } from "./program-search";

type ProgramMatch = ReturnType<typeof findPrograms>["exact"][number];
type Comparison = ProgramMatch["program"]["comparison"];

const numeric = "[font-family:'JetBrains_Mono',monospace] font-medium tabular-nums";
const columns = [
  "[--firm-columns:minmax(8.25rem,1.58fr)_minmax(7rem,.98fr)_minmax(8.25rem,1.08fr)_minmax(9.5rem,1.06fr)_minmax(4.25rem,.49fr)_minmax(6.25rem,.72fr)_minmax(7.5rem,.88fr)_minmax(6rem,.7fr)_3.5rem]",
  "sm:[--firm-columns:minmax(11.5rem,1.42fr)_minmax(8.25rem,1fr)_minmax(8.5rem,1.08fr)_minmax(10rem,1.06fr)_minmax(4.5rem,.49fr)_minmax(6.5rem,.75fr)_minmax(8.25rem,.95fr)_minmax(6.25rem,.68fr)_5.25rem]",
].join(" ");
const row = "grid grid-cols-[var(--firm-columns)]";
const heading = "flex items-center px-2.5 py-1.5 text-[10px] font-semibold leading-4 tracking-[0.1em] text-[#bac5d6] uppercase sm:px-3.5";
const cell = "flex min-w-0 flex-col justify-center px-2.5 py-3 sm:px-3.5";
const secondary = "text-xs leading-snug text-[#bac5d6]";
const frostedPill = "rounded-full border border-white/[0.08]";
const podium = [
  "[--shelf-aura:color-mix(in_srgb,var(--color-amber-400)_15%,transparent)]",
  "[--shelf-aura:color-mix(in_srgb,var(--color-slate-200)_12%,transparent)]",
  "[--shelf-aura:color-mix(in_srgb,var(--color-amber-600)_14%,transparent)]",
];
const cyanWash = "[--shelf-aura:rgba(125,211,252,0.05)]";
const largestAllocation = Math.max(...programs.map(({ comparison }) => comparison.maxAllocation));
const snapshotYear = Number(comparisonReviewedOn.slice(0, 4));
const snapshotLabel = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" })
  .format(new Date(comparisonReviewedOn));
const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function Rating({ firm, comparison }: { firm: string; comparison: Comparison }) {
  const rating = comparison.rating.toFixed(1);
  const progress = comparison.rating * 20;
  return (
    <div className="flex items-center gap-2">
      <span aria-hidden="true" className="relative grid size-10 shrink-0 place-items-center">
        <svg className="absolute inset-0 size-10! -rotate-90" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="17" stroke="white" strokeOpacity=".12" strokeWidth="2.5" />
          <circle cx="20" cy="20" r="17" pathLength="100" stroke="#7dd3fc" strokeWidth="2.5"
            strokeLinecap="round" strokeDasharray={progress + " 100"} />
        </svg>
        <span className={numeric + " text-xs text-[#d8f3ff]"}>{rating}</span>
      </span>
      <a href={comparison.reviewUrl} target="_blank" rel="noopener noreferrer" className="min-w-0 rounded-sm hover:text-white"
        title={"Trustpilot snapshot, " + snapshotLabel}>
        <span className="sr-only">{firm} on Trustpilot, {rating} out of 5, </span>
        <span aria-hidden="true" className="relative block w-fit whitespace-nowrap text-[11px] leading-4 tracking-[0.05em] text-white/30">
          ★★★★★
          <span className="absolute inset-y-0 left-0 overflow-hidden text-[#7dd3fc]" style={{ width: progress + "%" }}>★★★★★</span>
        </span>
        <span className="block text-[11px] leading-4 text-[#bac5d6]">
          <span className={numeric}>{comparison.reviews.toLocaleString("en-US")}</span> reviews
        </span>
      </a>
    </div>
  );
}

export function FirmTable({ matches }: { matches: readonly ProgramMatch[] }) {
  if (matches.length === 0) {
    return (
      <p className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 text-[#bac5d6]">
        No firms found. Try a different name or adjust the filters.
      </p>
    );
  }

  return (
    <div data-firm-shelf role="region" aria-label="Scroll firm programs" tabIndex={0}
      className="relative mx-auto w-full max-w-[1432px] overflow-x-auto overscroll-x-contain rounded-2xl [scrollbar-color:#495771_transparent] [scrollbar-width:thin] focus-visible:[outline:1px_solid_var(--focus-ring-color)] focus-visible:-outline-offset-1">
      <table role="table" aria-label="Prop firm programs"
        className={"grid min-w-[60.75rem] gap-1 text-left text-sm leading-5 sm:min-w-[69.25rem] " + columns}>
        <thead role="rowgroup" className="block">
          <tr role="row" className={row + " border border-transparent"}>
            <th role="columnheader" scope="col" className={heading + " sticky left-px z-10 max-[1156px]:bg-ink"}>Firm &amp; plan</th>
            <th role="columnheader" scope="col" className={heading}>Challenge fee</th>
            <th role="columnheader" scope="col" className={heading}>TP Rating</th>
            <th role="columnheader" scope="col" className={heading}>Country</th>
            <th role="columnheader" scope="col" className={heading}>Years<span className="sr-only"> in operation</span></th>
            <th role="columnheader" scope="col" className={heading}>Assets</th>
            <th role="columnheader" scope="col" className={heading} title="Largest starting account offered for the listed program">Max allocation</th>
            <th role="columnheader" scope="col" className={heading}>Profit split</th>
            <th role="columnheader" scope="col"><span className="sr-only">Firm website</span></th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="block space-y-2.5">
          {matches.map(({ program, misses }, index) => {
            const profile = `/prop-firms/${program.slug}`;
            const facts = program.comparison;
            const years = snapshotYear - facts.startYear;
            const allocation = dollars.format(facts.maxAllocation);
            const billingAmount = program.billing.match(/^([$€][\d,.]+)(.*)$/);

            return (
              <tr key={program.slug} role="row" data-firm-row
                className={row + " glass-surface relative isolate overflow-clip rounded-2xl bg-none transition-colors hover:border-white/[0.16] hover:bg-white/[0.055] focus-within:border-white/[0.16] motion-reduce:transition-none before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:-z-10 before:w-72 before:[background:linear-gradient(90deg,var(--shelf-aura),transparent)] "
                  + (podium[index] ?? cyanWash)}>
                <th role="rowheader" scope="row"
                  className={cell + " sticky left-px z-10 rounded-l-[15px] font-normal max-[1156px]:bg-[#181818] max-[1156px]:[background-image:linear-gradient(90deg,var(--shelf-aura),transparent)] max-[1156px]:[background-size:18rem_100%] max-[1156px]:bg-no-repeat"}>
                  <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <span aria-hidden="true" data-firm-logo
                      className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-[14px] bg-white/[0.06] p-0.5 font-semibold text-[#b9eaff] ring-1 ring-white/[0.12] sm:size-11">
                      {program.logo ? (
                        <Image src={program.logo} alt="" width={40} height={40} className="size-full rounded-xl object-contain p-1" />
                      ) : program.firm[0]}
                    </span>
                    <div className="min-w-0">
                      <Link href={profile} className="block w-fit rounded-sm font-semibold text-white hover:text-[#b9eaff]">{program.firm}</Link>
                      <Link href={`${profile}/challenges`} className={secondary + " block truncate rounded-sm hover:text-[#b9eaff]"}
                        aria-label={program.plan + " for " + program.firm} title={program.plan}>{program.plan}</Link>
                    </div>
                  </div>
                  {!!misses.length && (
                    <p className={secondary + " mt-1.5"}>
                      <span className="font-medium text-[#b9eaff]">Close match</span>{" · "}{misses.join(" · ")}
                    </p>
                  )}
                </th>
                <td role="cell" className={cell}>
                  <span className={numeric + " text-[#d8f3ff]"}>{program.fee}</span>
                  <span className="mt-0.5 text-[11px] leading-snug text-[#bac5d6]">
                    {billingAmount ? <><span className={numeric}>{billingAmount[1]}</span>{billingAmount[2]}</> : program.billing}
                  </span>
                  <span className="mt-1 text-[11px] leading-snug text-[#bac5d6]">
                    <span className={numeric}>{program.account}</span> · {program.evaluation}
                  </span>
                </td>
                <td role="cell" className={cell}><Rating firm={program.firm} comparison={facts} /></td>
                <td role="cell" className={cell}>
                  <div className={frostedPill + " flex w-fit max-w-full items-center gap-1 bg-black/30 px-1.5 py-1 text-xs text-[#e2e8f0]"}
                    title={facts.country}>
                    <span aria-hidden="true" className="shrink-0 text-sm leading-4">{facts.flag}</span>
                    <span className="truncate">{facts.country}</span>
                  </div>
                </td>
                <td role="cell" className={cell + " " + numeric + " whitespace-nowrap text-xs text-[#e2e8f0]"}
                  title={"Operating since " + facts.startYear}>{years} yrs</td>
                <td role="cell" className={cell}>
                  <div className="flex flex-wrap gap-1">
                    {program.market.split(" & ").map(asset => (
                      <span key={asset} className={frostedPill + " whitespace-nowrap bg-white/[0.05] px-2 py-0.5 text-[11px] text-[#dce5f2]"}>{asset}</span>
                    ))}
                  </div>
                </td>
                <td role="cell" className={cell}>
                  <a href={facts.allocationUrl} target="_blank" rel="noopener noreferrer" className={numeric + " w-fit rounded-sm text-white hover:text-[#b9eaff]"}
                    title={"Largest starting account for " + program.plan}>
                    {allocation}<span className="sr-only"> largest starting account for {program.firm}</span>
                  </a>
                  <span aria-hidden="true" data-allocation-track className="mt-2 block h-1.5 rounded-full bg-black/40 shadow-[inset_0_1px_2px_rgba(0,0,0,0.7)]">
                    <span className="block h-full rounded-full bg-linear-to-r from-[#67e8f9] via-[#7dd3fc] to-[#93c5fd] shadow-[0_0_8px_rgba(125,211,252,0.5)]"
                      style={{ width: (facts.maxAllocation / largestAllocation) * 100 + "%" }} />
                  </span>
                </td>
                <td role="cell" className={cell + " " + numeric + " text-xs text-[#e2e8f0]"}>{program.share}</td>
                <td role="cell" className="flex items-center justify-end pr-1.5 sm:pr-3">
                  <a href={program.termsUrl} target="_blank" rel="noopener noreferrer"
                    className="inline-flex min-h-8 items-center justify-center gap-0.5 whitespace-nowrap rounded-full border border-white/[0.12] bg-white/[0.06] px-1.5 text-[11px] font-semibold text-white backdrop-blur-sm hover:border-[#7dd3fc]/45 hover:bg-white/[0.1] focus-visible:-outline-offset-1 sm:gap-1.5 sm:px-3 sm:text-xs [@media(pointer:coarse)]:min-h-11">
                    Firm<span aria-hidden="true" className="text-[#7dd3fc]">↗</span><span className="sr-only"> website for {program.firm}</span>
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
