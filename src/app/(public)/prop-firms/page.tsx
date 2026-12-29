// PURPOSE: Introduces the prop firm directory and renders its searchable program listings.
// INPUTS/OUTPUTS: An optional market query initializes the directory filters. The page also exports metadata.
// DEPENDS ON: Next.js metadata, the local FirmList component, and the shared page-container utility.
// USED BY: The Prop firms menu, site search, and the About page.
// NOTES: Program terms are a dated snapshot. Each listing links to its official sources.

import type { Metadata } from "next";
import { FirmList } from "./firm-list";

const description = "Compare evaluation fees, loss limits, and trader payouts for individual prop firm programs.";

export const metadata: Metadata = {
  title: "Prop firm directory",
  description,
  alternates: { canonical: "/prop-firms" },
  openGraph: { title: "Prop firm directory — customplus", description, url: "/prop-firms" },
};

export default async function PropFirmsPage({ searchParams }: { searchParams: Promise<{ market?: string | string[] }> }) {
  const { market } = await searchParams;
  const initialMarket = typeof market === "string" ? market : undefined;
  return (
    <div className="page-container space-y-6 py-6 sm:space-y-8 sm:py-10">
      <header className="space-y-2">
        <h1 className="text-[length:var(--text-display)] leading-tight">Prop firm directory</h1>
        <p className="max-w-2xl text-muted sm:text-[length:1rem] sm:leading-6">{description}</p>
      </header>
      <FirmList key={initialMarket} initialMarket={initialMarket} />
    </div>
  );
}
