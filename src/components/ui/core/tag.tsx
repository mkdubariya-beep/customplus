// PURPOSE: Displays a short value or category in a compact inline tag.
// INPUTS/OUTPUTS: Exports Tag. Accepts React children and renders a span.
// DEPENDS ON: React and styles/tw.ts.
// USED BY: layout/component-guide.tsx.
// NOTES: Tag text stays on one line. The standard card variant uses a translucent ink border.

import { tw } from "@/styles/tw";
import type { ReactNode } from "react";

export function Tag({ children }: { children: ReactNode }) {
  return <span className={tw(styles)}>{children}</span>;
}

const styles = [
  "tag",
  String.raw`inline-flex items-center whitespace-nowrap min-h-6 text-[length:var(--text-small)] leading-[var(--line-small)] px-2`,
  String.raw`py-0.5 rounded-ui border border-solid border-current/20`,
  String.raw`[.card-standard_&]:border-ink/17`,
].join(" ");
