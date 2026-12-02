// PURPOSE: Wraps public routes in the shared themed shell.
// INPUTS/OUTPUTS: Public route content renders inside the session-aware frame.
// DEPENDS ON: PublicFrame and Next.js route groups.
// USED BY: The homepage, catalog, offers, comparison, blog, and public resource pages.
// NOTES: App Router keeps auth and admin under their own layouts.

import type { ReactNode } from "react";
import { PublicFrame } from "@/components/ui/layout/public-frame";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <PublicFrame>{children}</PublicFrame>;
}
