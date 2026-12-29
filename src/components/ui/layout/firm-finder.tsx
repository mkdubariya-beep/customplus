// PURPOSE: Provides homepage firm-name search, a joined market selector, table filters, and results.
// INPUTS/OUTPUTS: Updates the firm table as the reader types a name or selects a filter.
// DEPENDS ON: React, program-search.ts, FirmTable, Button, TextField, FilterGroup, Popover, Icon, and the glass-surface utility.
// USED BY: The customplus homepage.
// NOTES: Overlapping mint and blue gradients form one soft glow behind the homepage search.

"use client";

import { useState } from "react";
import { FirmTable } from "@/app/(public)/prop-firms/firm-table";
import {
  emptyProgramFilters,
  findPrograms,
  programMarketOptions,
  type ProgramFilters,
} from "@/app/(public)/prop-firms/program-search";
import { Button } from "@/components/ui/core/button";
import { FilterGroup } from "@/components/ui/core/filter-group";
import { Icon } from "@/components/ui/core/icon";
import { Popover } from "@/components/ui/core/popover";
import { TextField } from "@/components/ui/core/text";

type MenuChoice = { value: string; label: string };
type FilterMenu = { label: string; options: MenuChoice[]; previewCount?: number } & (
  | { key: "evaluation" | "instruments" | "countries" | "assets" | "platforms"; multiple: true }
  | { key: "minimumRating" | "minimumYears" | "minimumAllocation"; multiple: false }
);

const filterPill = "glass-surface inline-flex min-h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-2 text-xs text-white sm:px-3 sm:text-[13px] sm:[@media(pointer:coarse)]:min-h-11";
const marketSegment = [
  "min-h-9 min-w-0 rounded-full px-2 text-xs font-medium whitespace-nowrap text-white sm:px-4 sm:text-[13px]",
  "hover:bg-white/10 aria-pressed:bg-accent-start/15 aria-pressed:text-accent",
  "focus-visible:-outline-offset-2 motion-safe:transition-colors [@media(pointer:coarse)]:min-h-11",
].join(" ");

const plainChoices = (labels: string[]) => labels.map(label => ({ value: label, label }));
const countryNames = new Intl.DisplayNames("en", { type: "region" });
const countries = [
  "AR", "BR", "FR", "IT", "NL", "PL", "ES", "CA", "DE", "NG",
  "AU", "CL", "CZ", "IN", "IE", "JP", "MX", "PT", "ZA", "AE", "GB", "US",
];

const filterMenus: FilterMenu[] = [
  {
    key: "evaluation", label: "Program Type", multiple: true,
    options: [
      { value: "Instant", label: "Instant" },
      { value: "One-step", label: "1 Step" },
      { value: "Two-step", label: "2 Steps" },
      { value: "Three-step", label: "3 Steps" },
    ],
  },
  {
    key: "minimumRating", label: "Rank", multiple: false,
    options: [
      { value: "0", label: "Any" },
      { value: "4", label: "4.0+" },
      { value: "4.3", label: "4.3+" },
      { value: "4.5", label: "4.5+" },
    ],
  },
  {
    key: "instruments", label: "Instruments", multiple: true,
    options: plainChoices(["CFD", "Crypto CFD", "Futures", "Perps"]),
  },
  {
    key: "countries", label: "Countries", multiple: true, previewCount: 10,
    options: countries.map(value => ({ value, label: countryNames.of(value) ?? value })),
  },
  {
    key: "minimumYears", label: "Years in Operation", multiple: false,
    options: [1, 3, 5].map(years => ({ value: String(years), label: years + "+ years" })),
  },
  {
    key: "assets", label: "Assets", multiple: true,
    options: plainChoices(["FX", "Indices", "Metals", "Energy", "Crypto", "Stocks", "Other Commodities", "GAU", "Synthetic"]),
  },
  {
    key: "platforms", label: "Platforms", multiple: true, previewCount: 8,
    options: plainChoices(["MT5", "Match Trader", "cTrader", "TradeLocker", "DXTrade", "MT4", "TradingView", "PropX", "TopstepX"]),
  },
  {
    key: "minimumAllocation", label: "Max Allocation", multiple: false,
    options: [
      { value: "400000", label: "$400K+" },
      { value: "600000", label: "$600K+" },
      { value: "1000000", label: "$1M+" },
      { value: "2000000", label: "$2M+" },
    ],
  },
];

function hasSelection(menu: FilterMenu, filters: ProgramFilters) {
  return menu.multiple ? filters[menu.key].length > 0 : filters[menu.key] > 0;
}

function FinderFilterPopup({ menu, filters, applyFilter }: {
  menu: FilterMenu;
  filters: ProgramFilters;
  applyFilter: (change: Partial<ProgramFilters>) => void;
}) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const term = query.trim().toLowerCase();
  const selected = menu.multiple ? filters[menu.key] : [];
  const options = menu.options.filter(({ label, value }, index) => {
    if (term) return label.toLowerCase().includes(term);
    return expanded || menu.previewCount === undefined || index < menu.previewCount || selected.includes(value);
  });

  return (
    <div className="flex flex-col gap-2">
      {menu.key === "countries" && (
        <div className="order-first grid gap-2">
          <p className="text-xs leading-relaxed text-muted">
            Countries supported by firms. Some challenges have additional restrictions.
          </p>
          <TextField type="search" aria-label="Search countries" placeholder="Search"
            autoComplete="off" value={query} onChange={event => setQuery(event.target.value)}
            className="[--text-field-height:36px] [--text-field-padding-x:10px] [--text-field-background:#1e1f20] [--text-field-focus:var(--focus-ring-color)]" />
        </div>
      )}
      {options.length === 0 ? (
        <p role="status" className="px-1 py-2 text-xs text-muted">No countries found.</p>
      ) : menu.multiple ? (
        <FilterGroup label={menu.label} options={options} value={filters[menu.key]} multiple variant="pill"
          onValueChange={value => applyFilter({ [menu.key]: value })} />
      ) : (
        <FilterGroup label={menu.label} options={options} value={String(filters[menu.key])} clearValue="0" variant="pill"
          onValueChange={value => applyFilter({ [menu.key]: Number(value) })} />
      )}
      {menu.previewCount !== undefined && !term && (
        <Button type="button" variant="text" aria-expanded={expanded} onClick={() => setExpanded(current => !current)}
          className="min-h-7 self-start py-0 text-xs text-cream [@media(pointer:coarse)]:min-h-9">
          {expanded ? "See fewer" : "See more"}
          <Icon name="down" className={expanded ? "size-3! rotate-180" : "size-3!"} />
        </Button>
      )}
      <div className="-order-2 flex items-center justify-between gap-3">
        <span aria-hidden="true" className="text-xs font-medium text-cream">{menu.label}</span>
        <Button type="button" variant="text" disabled={!hasSelection(menu, filters)}
          className="min-h-7 py-0 text-xs text-cream [&:disabled:hover]:text-cream [@media(pointer:coarse)]:min-h-9"
          onClick={event => {
            event.currentTarget.closest('[role="dialog"]')
              ?.querySelector<HTMLElement>("button.filter-chip:not(:disabled), input[type=search]")?.focus();
            applyFilter({ [menu.key]: menu.multiple ? [] : 0 });
          }}>
          Clear selection
        </Button>
      </div>
    </div>
  );
}

export function FirmFinder() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(emptyProgramFilters);

  const { exact, close } = findPrograms(filters, query);
  const matches = [...exact, ...close];

  function applyFilter(change: Partial<ProgramFilters>) {
    setFilters(current => ({ ...current, ...change }));
  }

  const isFiltered = Boolean(query.trim()) || filters.market !== null || filterMenus.some(menu => hasSelection(menu, filters));

  return (
    <section aria-labelledby="firm-finder-title" className="relative isolate mx-auto w-[calc(100%_-_2*var(--gutter))] max-w-[var(--content-width)] pt-12 sm:pt-16 lg:pt-20">
      <div
        data-finder-glow
        aria-hidden="true"
        className={"pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-64 max-w-[67rem] sm:h-80 forced-colors:hidden " +
          "[background-image:radial-gradient(ellipse_62%_54%_at_44%_51%,color-mix(in_srgb,var(--color-accent-start)_13%,transparent),transparent_70%),radial-gradient(ellipse_62%_52%_at_58%_55%,color-mix(in_srgb,var(--color-accent-end)_16%,transparent),transparent_67%)]"}
      />
      <div className="mx-auto w-full max-w-[58rem] space-y-5">
        <header className="space-y-2 text-center">
          <h1 id="firm-finder-title" className="text-[length:clamp(2.25rem,4.4vw,3.5rem)] leading-[1.1] tracking-[-0.045em]">
            Find a <span className="bg-clip-text text-transparent [background-image:var(--gradient-accent)] forced-colors:text-cream">prop firm</span>
          </h1>
          <p className="text-cream/75 sm:text-base">Compare challenge fees, ratings, and program terms.</p>
        </header>

        <div className="grid gap-3">
          <div
            role="search" aria-label="Firm table search"
            className="mx-auto flex h-14 w-full max-w-[41.25rem] items-center gap-2 rounded-full bg-[#1E1F20] px-3.5 shadow-[0_6px_24px_#0005] sm:h-16 sm:gap-3 sm:px-5"
          >
            <Icon name="search" className="size-[18px]! text-cream/80" />
            <label htmlFor="firm-finder-query" className="sr-only">Search prop firms</label>
            <TextField
              id="firm-finder-query" type="search" maxLength={240} value={query} autoComplete="off" spellCheck={false}
              aria-controls="firm-finder-results" placeholder="Search by firm name"
              className="flex-1 [--text-field-height:40px] [--text-field-padding-x:0px] [--text-field-background:transparent] [--text-field-border:transparent] [--text-field-focus:transparent] [--text-field-placeholder:var(--color-muted)] [&:is(input)]:text-[length:16px]!"
              onChange={event => setQuery(event.target.value)}
            />
          </div>

          <div role="group" aria-label="Markets"
            className="glass-surface mx-auto grid w-fit max-w-full grid-cols-4 rounded-full border-white/10 bg-ink/65 p-0.5">
            {programMarketOptions.map(market => (
              <button key={market} type="button" aria-pressed={filters.market === market}
                aria-controls="firm-finder-results"
                className={marketSegment}
                onClick={() => setFilters(current => ({ ...current, market: current.market === market ? null : market }))}>
                {market}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section id="firm-finder-results" aria-label="Firm results" className="mt-3 grid min-w-0 gap-3">
        <div role="group" aria-label="Program filters"
          className="flex min-w-0 items-center gap-2 overflow-x-auto overscroll-x-contain [scrollbar-width:thin] lg:flex-wrap lg:overflow-visible">
          {filterMenus.map(menu => (
            <Popover key={menu.key} title={menu.label} align="center" hideHeader
              className="border-white/10 bg-ink/70 p-3! [--glass-blur:12px] [--glass-sheen:5%]" trigger={
              <button type="button" data-filtered={hasSelection(menu, filters)}
                className={filterPill + " group gap-1 bg-ink/55 [--glass-blur:6px] " +
                  "hover:bg-white/10 data-[state=open]:bg-white/10 data-[filtered=true]:bg-white/10 sm:gap-1.5 max-lg:focus-visible:-outline-offset-2"}>
                {menu.label}
                <Icon name="down" className="size-3! group-data-[state=open]:rotate-180" />
              </button>
            }>
              <FinderFilterPopup menu={menu} filters={filters} applyFilter={applyFilter} />
            </Popover>
          ))}
        </div>
        <p role="status" className="sr-only">
          {isFiltered ? (
            <>
              {exact.length ? exact.length + (exact.length === 1 ? " exact match" : " exact matches") : "No exact matches"}
              {close.length > 0 && " · " + close.length + (close.length === 1 ? " close match" : " close matches")}
            </>
          ) : "All firms shown"}
        </p>
        <FirmTable matches={matches} />
      </section>
    </section>
  );
}
