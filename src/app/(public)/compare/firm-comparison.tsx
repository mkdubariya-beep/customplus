// PURPOSE: Compares the published terms of two selected prop firm programs.
// INPUTS/OUTPUTS: Reads optional firm and with URL parameters and displays the selected programs in a comparison table.
// DEPENDS ON: React, Next.js navigation and Link, SelectField, the local program catalog, and glass-surface.
// USED BY: The /compare/ route.
// NOTES: Distinct slugs preselect the pair. Selectors prevent duplicates. Glass headers and alternating tints mark the columns and rows.

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { SelectField } from "@/components/ui/core/select-field";
import { programs } from "../prop-firms/programs";

type Program = (typeof programs)[number];

const rows: { label: string; value: (program: Program) => string }[] = [
  { label: "Account size", value: program => program.account },
  { label: "Market", value: program => program.market },
  { label: "Challenge fee", value: program => `${program.fee} · ${program.billing}` },
  { label: "Evaluation", value: program => program.evaluation },
  { label: "Profit target", value: program => program.target },
  { label: "Minimum activity", value: program => program.minimumDays },
  { label: "Loss limit", value: program => `${program.loss} · ${program.lossRule}` },
  { label: "Trader share", value: program => program.share },
  { label: "Payout eligibility", value: program => program.payout },
];

export function FirmComparison() {
  const params = useSearchParams();
  const firm = params.get("firm");
  const otherFirm = params.get("with");
  const first = programs.find(program => program.slug === firm) ?? programs[0];
  const second = programs.find(program => program.slug === otherFirm && program.slug !== first?.slug)
    ?? programs.find(program => program.slug !== first?.slug);
  if (!first || !second) return <p className="text-muted">Add two firm programs to compare their terms.</p>;
  return <ComparisonTable key={first.slug + ":" + second.slug} initialFirst={first} initialSecond={second} />;
}

function ComparisonTable({ initialFirst, initialSecond }: { initialFirst: Program; initialSecond: Program }) {
  const [first, setFirst] = useState(initialFirst);
  const [second, setSecond] = useState(initialSecond);
  const choices = (selectedSlug: string) => programs.map(program => ({
    value: program.slug,
    label: program.firm,
    disabled: program.slug === selectedSlug,
  }));

  return (
    <div className="min-w-0 space-y-5">
      <div className="grid max-w-2xl grid-cols-2 gap-3">
        <div className="grid min-w-0 gap-1.5">
          <label htmlFor="first-program" className="text-sm font-medium">First firm</label>
          <SelectField id="first-program" label="First firm" value={first.slug} options={choices(second.slug)}
            onValueChange={slug => setFirst(programs.find(program => program.slug === slug) ?? first)} />
        </div>
        <div className="grid min-w-0 gap-1.5">
          <label htmlFor="second-program" className="text-sm font-medium">Second firm</label>
          <SelectField id="second-program" label="Second firm" value={second.slug} options={choices(first.slug)}
            onValueChange={slug => setSecond(programs.find(program => program.slug === slug) ?? second)} />
        </div>
      </div>

      <div className="overflow-hidden rounded-ui border border-line bg-surface">
        <table className="w-full table-fixed text-left text-xs leading-5 sm:text-sm [&_td]:wrap-anywhere [&_td]:p-2.5 [&_th]:wrap-anywhere [&_th]:p-2.5 sm:[&_td]:px-4 sm:[&_th]:px-4">
          <caption className="sr-only">{first.firm} and {second.firm} program comparison</caption>
          <thead>
            <tr className="border-b border-line bg-ink/45 align-top">
              <th scope="col" className="w-[28%] text-muted">Terms</th>
              {[first, second].map(program => (
                <th scope="col" key={program.slug} className="font-normal">
                  <div className="glass-surface rounded-ui px-1.5 py-2 [--glass-blur:6px] [--glass-sheen:4%] max-sm:-mx-1 sm:px-3">
                    <Link href={`/prop-firms/${program.slug}`} className="font-semibold text-accent hover:text-cream">{program.firm}</Link>
                    <p className="mt-1 text-xs text-muted">{program.plan}</p>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(({ label, value }) => (
              <tr key={label} className="align-top even:bg-linear-to-r even:from-accent-start/[0.04] even:to-white/[0.02]">
                <th scope="row" className="font-medium text-muted">{label}</th>
                <td>{value(first)}</td>
                <td>{value(second)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
