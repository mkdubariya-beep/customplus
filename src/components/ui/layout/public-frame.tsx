// PURPOSE: Shares the session-aware public shell across public and member routes.
// INPUTS/OUTPUTS: Receives route content and supplies a header, main landmark, and footer.
// DEPENDS ON: Better Auth request access, staff permissions, SiteFrame, SiteHeader, and SiteFooter.
// USED BY: The public and member layouts and the global not-found route.
// NOTES: Only the signed-in and staff capabilities are passed to the browser.

import type { ReactNode } from "react";
import { currentUser } from "@/lib/access";
import { canAccessAdmin } from "@/lib/permissions";
import { SiteFooter } from "./footer";
import { SiteFrame } from "./frame";
import { SiteHeader } from "./header";

export async function PublicFrame({ children }: { children: ReactNode }) {
  const user = await currentUser();

  return (
    <SiteFrame
      header={<SiteHeader signedIn={Boolean(user)} showAdmin={Boolean(user?.emailVerified && canAccessAdmin(user.role))} />}
      footer={<SiteFooter />}
    >
      {children}
    </SiteFrame>
  );
}
