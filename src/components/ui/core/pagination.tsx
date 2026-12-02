// PURPOSE: Renders page numbers and previous and next controls.
// INPUTS/OUTPUTS: Exports Pagination. Accepts a page, total pages, and either a callback or a URL generator.
// DEPENDS ON: React and icon.tsx.
// USED BY: layout/component-guide.tsx and tests/fixtures/core-controls.tsx.
// NOTES: Page numbers are one-based. Long ranges collapse into ellipses.

import type { ReactNode } from "react";
import { Icon } from "./icon";

type PaginationProps = {
  page: number;
  totalPages: number;
  label?: string;
} & (
  | { onPageChange: (page: number) => void; hrefForPage?: never }
  | { hrefForPage: (page: number) => string; onPageChange?: never }
);

function pageNumbers(current: number, total: number): (number | string)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const numbers = [1, current - 1, current, current + 1, total];
  const visible: (number | string)[] = [];
  let previous = 0;
  for (const number of numbers) {
    if (number <= previous || number > total) continue;
    const gap = number - previous;
    if (gap === 2) visible.push(previous + 1);
    if (gap > 2) visible.push(`gap-before-${number}`);
    visible.push(number);
    previous = number;
  }
  return visible;
}

const control = "inline-flex min-h-9 min-w-9 items-center justify-center rounded-ui px-2 text-sm tabular-nums";
const interactive = control + " hover:bg-current/10";

export function Pagination({ page, totalPages, label = "Pagination", hrefForPage, onPageChange }: PaginationProps) {
  if (!Number.isSafeInteger(totalPages) || totalPages < 2) return null;
  const current = Math.max(1, Math.min(Number.isFinite(page) ? Math.trunc(page) : 1, totalPages));

  function controlFor(target: number, accessibleName: string, content: ReactNode) {
    if (target < 1 || target > totalPages) {
      return <button type="button" disabled aria-label={accessibleName} className={control}>{content}</button>;
    }
    if (hrefForPage) {
      return <a href={hrefForPage(target)} aria-label={accessibleName} className={interactive}>{content}</a>;
    }
    return <button type="button" onClick={() => onPageChange(target)} aria-label={accessibleName} className={interactive}>{content}</button>;
  }

  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-center gap-1">
      {controlFor(current - 1, "Previous page", <Icon name="left" />)}
      <span aria-current="page" className="px-2 text-sm tabular-nums sm:hidden">Page {current} of {totalPages}</span>
      <ul className="hidden items-center gap-1 sm:flex">
        {pageNumbers(current, totalPages).map(number => (
          <li key={number}>
            {typeof number === "string" ? (
              <span aria-hidden="true" className="px-1 text-muted">…</span>
            ) : number === current ? (
              <span aria-current="page" className={control + " border border-line font-semibold"}><span className="sr-only">Page </span>{number}</span>
            ) : controlFor(number, `Page ${number}`, number)}
          </li>
        ))}
      </ul>
      {controlFor(current + 1, "Next page", <Icon />)}
    </nav>
  );
}
