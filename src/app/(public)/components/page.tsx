// PURPOSE: Defines the typography and component reference route.
// INPUTS/OUTPUTS: Exports ComponentsPage and metadata. Renders the interactive ComponentGuide.
// DEPENDS ON: Next.js metadata and the shared ComponentGuide.
// USED BY: Next.js App Router at /components.
// NOTES: The footer links to this public reference route.

import type { Metadata } from "next";
import { ComponentGuide } from "@/components/ui/layout/component-guide";

export const metadata: Metadata = {
  title: "Typography & components",
  description: "Explore customplus’s DM Sans type scale and try the interface components.",
  alternates: { canonical: "/components" },
};

export default function ComponentsPage() {
  return <ComponentGuide />;
}
