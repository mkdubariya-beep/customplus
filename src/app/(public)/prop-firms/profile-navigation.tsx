// PURPOSE: Renders compact route links for the sections of a firm profile.
// INPUTS/OUTPUTS: Takes the firm slug and section labels. Renders links with the current page marked.
// DEPENDS ON: Next.js Link and useSelectedLayoutSegment, React, glass utilities, and Mint Sky tokens.
// USED BY: The shared firm profile layout.
// NOTES: The glass strip scrolls horizontally on narrow screens. Revealing the current link keeps vertical scroll in place.

"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef } from "react";

type Section = { segment: string | null; label: string };

export function ProfileNavigation({ slug, sections }: { slug: string; sections: readonly Section[] }) {
  const currentSegment = useSelectedLayoutSegment();
  const rail = useRef<HTMLElement>(null);
  const currentLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const row = rail.current;
    const link = currentLink.current;
    if (!row || !link) return;

    const revealCurrentLink = () => {
      const rowBounds = row.getBoundingClientRect();
      const linkBounds = link.getBoundingClientRect();
      const inset = row.clientLeft + 4;
      const hiddenLeft = linkBounds.left - rowBounds.left - inset;
      const hiddenRight = linkBounds.right - rowBounds.right + inset;
      if (hiddenLeft < 0) row.scrollLeft += hiddenLeft;
      else if (hiddenRight > 0) row.scrollLeft += hiddenRight;
    };

    revealCurrentLink();
    const observer = new ResizeObserver(revealCurrentLink);
    observer.observe(row);
    return () => observer.disconnect();
  }, [currentSegment]);

  return (
    <nav
      ref={rail}
      aria-label="Firm sections"
      className="glass-surface glass-panel flex w-fit max-w-full gap-1 overflow-x-auto rounded-ui p-1 [--glass-tint:84%] [--glass-sheen:3%] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {sections.map(({ segment, label }) => {
        const isCurrent = currentSegment === segment;
        return (
          <Link
            key={label}
            ref={isCurrent ? currentLink : undefined}
            href={`/prop-firms/${slug}${segment ? `/${segment}` : ""}`}
            scroll={false}
            aria-current={isCurrent ? "page" : undefined}
            className={`inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-ui px-3.5 text-[13px] font-medium leading-5 focus-visible:-outline-offset-2 [@media(pointer:coarse)]:min-h-11 ${isCurrent ? "[background:var(--gradient-accent)] text-ink" : "text-muted hover:bg-ink/70 hover:text-cream"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
