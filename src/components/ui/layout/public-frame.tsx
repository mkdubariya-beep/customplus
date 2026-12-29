// PURPOSE: Shares the session-aware public shell across public and member routes.
// INPUTS/OUTPUTS: Route content, the current session, and firm summaries render the public shell.
// DEPENDS ON: Better Auth request access, the firm catalog, SiteFrame, SiteHeader, and SiteFooter.
// USED BY: The public and member layouts and the global not-found route.
// NOTES: The header receives account display details and firm names and slugs rather than full catalog records.

import type { ReactNode } from "react";
import { programs } from "@/app/(public)/prop-firms/programs";
import { currentUser } from "@/lib/access";
import { SiteFooter } from "./footer";
import { SiteFrame } from "./frame";
import { SiteHeader } from "./header";

const firms = programs.map(({ slug, firm }) => ({ slug, name: firm }));

export async function PublicFrame({ children }: { children: ReactNode }) {
  const user = await currentUser();

  return (
    <SiteFrame
      header={<SiteHeader account={user ? { name: user.name, image: user.image } : null} firms={firms} />}
      footer={<SiteFooter />}
    >
      {children}
    </SiteFrame>
  );
}
