// PURPOSE: Lets readers search and compare the published terms of individual prop firm programs.
// INPUTS/OUTPUTS: An optional starting market, search text, and current filters determine the visible programs.
// DEPENDS ON: programs.ts, Next.js Link, React state, shared controls and cards, and glass-surface.
// USED BY: app/prop-firms/page.tsx.
// NOTES: Unknown starting markets fall back to All markets. Firm names link to local profiles.

"use client";

import Link from "next/link";
import { programs, reviewedDateLabel, reviewedOn } from "./programs";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/core/button";
import { Card } from "@/components/ui/core/card";
import { SelectField } from "@/components/ui/core/select-field";
import { TextField } from "@/components/ui/core/text";

const marketOptions = [
  { value: "all", label: "All markets" },
  { value: "Forex & CFDs", label: "Forex & CFDs" },
  { value: "Futures", label: "Futures" },
];
const evaluationOptions = [
  { value: "all", label: "All evaluations" },
  { value: "One-step", label: "One-step" },
  { value: "Two-step", label: "Two-step" },
];

export function FirmList({ initialMarket }: { initialMarket?: string }) {
  const searchInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [market, setMarket] = useState(() => (
    marketOptions.find(option => option.value === initialMarket)?.value ?? "all"
  ));
  const [evaluation, setEvaluation] = useState("all");
  const term = query.trim().toLowerCase();
  const matches = programs.filter(program =>
    (market === "all" || program.market === market) &&
    (evaluation === "all" || program.evaluation === evaluation) &&
    `${program.firm} ${program.plan}`.toLowerCase().includes(term)
  );

  function resetFilters() {
    setQuery("");
    setMarket("all");
    setEvaluation("all");
    searchInput.current?.focus();
  }

  return (
    <div className="space-y-5">
      <div role="search" aria-label="Filter prop firms"
        className="glass-surface grid gap-3 rounded-ui p-3 [--glass-sheen:3%] [--glass-blur:6px] sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] sm:p-4">
        <div className="grid min-w-0 gap-1.5 [--text-field-height:40px]">
          <label htmlFor="firm-search" className="font-medium">Search</label>
          <TextField ref={searchInput} id="firm-search" type="search" placeholder="Firm or program name" value={query} onChange={event => setQuery(event.target.value)} />
        </div>
        <div className="field grid min-w-0 gap-1.5">
          <label htmlFor="firm-market" className="font-medium">Market</label>
          <SelectField id="firm-market" label="Market" value={market} onValueChange={setMarket} options={marketOptions} />
        </div>
        <div className="field grid min-w-0 gap-1.5">
          <label htmlFor="firm-evaluation" className="font-medium">Evaluation</label>
          <SelectField id="firm-evaluation" label="Evaluation" value={evaluation} onValueChange={setEvaluation} options={evaluationOptions} />
        </div>
      </div>
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4">
        <p role="status" className="font-medium">{matches.length} {matches.length === 1 ? "program" : "programs"}</p>
        {(query || market !== "all" || evaluation !== "all") && (
          <Button variant="text" type="button" onClick={resetFilters}>Clear filters</Button>
        )}
      </div>
      {matches.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {matches.map(program => (
            <Card key={program.slug} aria-label={program.firm} className="flex flex-col gap-4">
              <header className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-[length:var(--text-h2)] leading-tight">
                    <Link href={`/prop-firms/${program.slug}`} className="rounded-ui hover:text-accent">{program.firm}</Link>
                  </h2>
                  <p className="mt-1 text-muted">{program.plan} · {program.account}</p>
                </div>
                <p className="text-[length:var(--text-small)] text-accent">{program.market} · {program.evaluation}</p>
              </header>
              <dl className="grid grow content-start gap-4 border-t border-line pt-4 sm:grid-cols-3">
                {[
                  ["Challenge fee", program.fee, program.billing],
                  ["Evaluation loss limit", program.loss, program.lossRule],
                  ["Trader share", program.share, program.payout],
                ].map(([label, value, detail]) => (
                  <div key={label}>
                    <dt className="text-[length:var(--text-small)] text-muted">{label}</dt>
                    <dd className="mt-1">
                      <span className="block font-semibold tabular-nums">{value}</span>
                      <span className="mt-1 block text-[length:var(--text-small)] leading-[var(--line-small)] text-muted">{detail}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-[length:var(--text-small)] font-medium text-accent">
                <a href={program.termsUrl} aria-label={`${program.firm} program terms`} className="hover:text-cream">Program terms</a>
                {program.payoutUrl && <a href={program.payoutUrl} aria-label={`${program.firm} payout policy`} className="hover:text-cream">Payout policy</a>}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <p className="rounded-ui border border-line bg-surface p-5 text-muted">No programs match. Try another name or clear the filters.</p>
      )}
      <p className="text-[length:var(--text-small)] text-muted">Terms checked <time dateTime={reviewedOn}>{reviewedDateLabel}</time>. Prices apply to the account size shown.</p>
    </div>
  );
}
