// PURPOSE: Provides a shared article surface for content and actions.
// INPUTS/OUTPUTS: Exports Card. Accepts an article element's props and an optional surface tone.
// DEPENDS ON: React, styles/tw.ts, the glass-surface utility, and Mint Sky tokens.
// USED BY: The desktop header, Offers, firm directory, blog cards, About, Home topic cards, and the component guide.
// NOTES: All tones share the same default corner radius. The glow tone adds corner gradients and a tinted border.

import type { ComponentPropsWithRef } from "react";
import { tw } from "@/styles/tw";

const glass = "glass-surface text-cream motion-safe:transition-colors hover:border-white/[0.16] focus-within:border-white/[0.16]";
const surfaces = {
  default: glass + " hover:bg-white/[0.055]",
  alternate: glass + " [--glass-opacity:5%] hover:bg-white/[0.075]",
  accent: "border border-[color:var(--color-accent-end)] [background:var(--gradient-accent)] text-ink",
  glow: glass,
} as const;

const glowSurface = {
  background: [
    "radial-gradient(110% 100% at 100% 0%, rgb(128 179 255 / 20%) 0%, transparent 55%)",
    "radial-gradient(100% 100% at 0% 100%, rgb(184 243 228 / 16%) 0%, transparent 55%)",
    "rgb(17 19 24 / 90%)",
  ].join(", "),
  borderColor: "rgb(184 243 228 / 18%)",
};

type CardProps = ComponentPropsWithRef<"article"> & {
  tone?: keyof typeof surfaces;
};

export function Card({ tone = "default", className, style, ...props }: CardProps) {
  return (
    <article
      {...props}
      data-card-tone={tone}
      className={tw("min-w-0 rounded-2xl p-[var(--card-padding)]", surfaces[tone], className)}
      style={tone === "glow" ? { ...glowSurface, ...style } : style}
    />
  );
}
