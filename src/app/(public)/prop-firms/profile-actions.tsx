// PURPOSE: Renders the matching Compare and Buy controls in the firm identity row.
// INPUTS/OUTPUTS: Takes the firm name, slug, and official program URL. Renders two action links.
// DEPENDS ON: Core Button, glass-surface, and the /compare/ route.
// USED BY: app/prop-firms/[slug]/layout.tsx.
// NOTES: The outlined glass Compare link preselects this firm. Both actions fill the row on small screens.

"use client";

import { Button } from "@/components/ui/core/button";

const actionSize = "min-w-0 justify-center px-3 text-[length:13px] md:min-w-24 [@media(pointer:coarse)]:min-h-11";

export function ProfileActions({ firm, slug, programUrl }: { firm: string; slug: string; programUrl: string }) {
  return (
    <div role="group" aria-label={`${firm} quick actions`} className="grid w-full grid-cols-2 gap-2 md:w-fit">
      <Button
        href={`/compare?firm=${slug}`}
        variant="text"
        arrow={false}
        className={`${actionSize} glass-surface text-muted [--glass-sheen:3%] [--glass-blur:6px] [&]:border-line hover:bg-white/5 [&:hover]:text-cream`}
      >
        Compare
      </Button>
      <Button href={programUrl} arrow={false} className={`${actionSize} border-0`}>
        Buy
      </Button>
    </div>
  );
}
