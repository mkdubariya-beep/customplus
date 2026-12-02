// PURPOSE: Searches the reviewed program catalog by firm name and applies program filters.
// INPUTS/OUTPUTS: Exports market choices and accepts a name query, optional market, and detailed filters. Returns exact and close program matches.
// DEPENDS ON: programs.ts for trading availability, ratings, start years, and starting allocations.
// USED BY: The homepage FirmFinder component.
// NOTES: Markets match the current program's instruments. Multi-select choices are alternatives within each filter group.

import { comparisonReviewedOn, programs, type ProgramAvailability } from "./programs";

const instrumentByMarket = { Forex: "CFD", Futures: "Futures", Crypto: "Crypto CFD", Perps: "Perps" } as const;
type ProgramMarket = keyof typeof instrumentByMarket;
export const programMarketOptions = Object.keys(instrumentByMarket) as ProgramMarket[];

export type ProgramFilters = {
  market: ProgramMarket | null;
  evaluation: string[];
  minimumRating: number;
  instruments: string[];
  countries: string[];
  minimumYears: number;
  assets: string[];
  platforms: string[];
  minimumAllocation: number;
};

export const emptyProgramFilters: ProgramFilters = {
  market: null,
  evaluation: [],
  minimumRating: 0,
  instruments: [],
  countries: [],
  minimumYears: 0,
  assets: [],
  platforms: [],
  minimumAllocation: 0,
};

const snapshotYear = Number(comparisonReviewedOn.slice(0, 4));

function matchesAny(selection: string[], available: readonly string[]) {
  return selection.length === 0 || selection.some(value => available.includes(value));
}

function matchesMarket(market: ProgramFilters["market"], availability: ProgramAvailability) {
  return market === null || (
    availability.instruments.includes(instrumentByMarket[market])
    && (market !== "Forex" || availability.assets.includes("FX"))
  );
}

function matchesLocationAndPlatform(filters: ProgramFilters, availability: ProgramAvailability) {
  if (filters.countries.length === 0) return matchesAny(filters.platforms, availability.platforms);

  return filters.countries.some(country =>
    !availability.restrictedCountries.includes(country)
    && matchesAny(filters.platforms, availability.platformsByCountry?.[country] ?? availability.platforms)
  );
}

export function findPrograms(filters: ProgramFilters, query: string) {
  const normalizeName = (name: string) => name.toLowerCase().replace(/[\s-]+/g, "");
  const term = normalizeName(query);
  const candidates = programs.filter(({ firm, comparison, availability }) =>
    normalizeName(firm).includes(term)
    && comparison.rating >= filters.minimumRating
    && snapshotYear - comparison.startYear >= filters.minimumYears
    && comparison.maxAllocation >= filters.minimumAllocation
    && matchesMarket(filters.market, availability)
    && matchesAny(filters.instruments, availability.instruments)
    && matchesAny(filters.assets, availability.assets)
    && matchesLocationAndPlatform(filters, availability)
  );
  const scored = candidates.map(program => ({
    program,
    misses: matchesAny(filters.evaluation, [program.evaluation]) ? [] : [program.evaluation + " evaluation"],
  }));

  const exact = scored.filter(({ misses }) => misses.length === 0);
  const close = term && exact.length === 0 ? scored.slice(0, 2) : [];

  return { exact, close };
}
