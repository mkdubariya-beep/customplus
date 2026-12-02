// PURPOSE: Provides a shared article surface for content and actions.
// INPUTS/OUTPUTS: Exports Card. Accepts an article element's props and an optional surface tone.
// DEPENDS ON: React, styles/tw.ts, the glass-surface utility, and Mint Sky tokens.
// USED BY: Offers, firm directory, blog cards, About, Home topic cards, and the component guide.
// NOTES: Default and alternate cards use translucent fills. Accent cards use the Mint Sky gradient with ink text.

import type { ComponentPropsWithRef } from "react";
import { tw } from "@/styles/tw";

const glass = "glass-surface text-cream motion-safe:transition-colors hover:border-white/[0.16] focus-within:border-white/[0.16]";
const surfaces = {
  default: glass + " hover:bg-white/[0.055]",
  alternate: glass + " [--glass-opacity:5%] hover:bg-white/[0.075]",
  accent: "border border-[color:var(--color-accent-end)] [background:var(--gradient-accent)] text-ink",
} as const;

type CardProps = ComponentPropsWithRef<"article"> & {
  tone?: keyof typeof surfaces;
};

export function Card({ tone = "default", className, ...props }: CardProps) {
  return (
    <article
      {...props}
      data-card-tone={tone}
      className={tw("min-w-0 rounded-ui p-[var(--card-padding)]", surfaces[tone], className)}
    />
  );
}
