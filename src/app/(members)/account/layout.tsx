// PURPOSE: Protect the member workspace and render it inside the themed site frame.
// INPUTS/OUTPUTS: The current request and account content produce a verified member page or a redirect.
// DEPENDS ON: The verified-session guard, PublicFrame and the member navigation workspace.
// USED BY: Every route under /account.
// NOTES: Child data reads and server actions enforce verification separately from the layout.
import type { ReactNode } from "react";
import { PublicFrame } from "@/components/ui/layout/public-frame";
import { requireUser } from "@/lib/access";
import { AccountWorkspace } from "./account-workspace";

export default async function MemberAccountLayout({ children }: { children: ReactNode }) {
  const { name, image } = await requireUser();

  return (
    <PublicFrame>
      <AccountWorkspace name={name} image={image}>{children}</AccountWorkspace>
    </PublicFrame>
  );
}
