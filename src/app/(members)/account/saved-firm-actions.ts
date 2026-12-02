// PURPOSE: Store and remove reviewed firm slugs for a verified member.
// INPUTS/OUTPUTS: The requested slug and saved state update the requesting member's own shortlist.
// DEPENDS ON: The verified-session guard, the public firm catalog, Prisma and Next.js cache invalidation.
// USED BY: The public firm profile heart and the member saved-firm list.
// NOTES: Explicit save and remove operations remain safe to retry.
"use server";

import { revalidatePath } from "next/cache";
import { programs } from "@/app/(public)/prop-firms/programs";
import { requireUser } from "@/lib/access";
import { db } from "@/lib/db";

export async function setFirmSaved(firmSlug: string, saved: boolean) {
  const { id: userId } = await requireUser();
  if (typeof saved !== "boolean" || !programs.some(({ slug }) => slug === firmSlug)) return;

  const where = { userId, firmSlug };
  if (saved) {
    await db().savedFirm.createMany({ data: where, skipDuplicates: true });
  } else {
    await db().savedFirm.deleteMany({ where });
  }

  revalidatePath(`/prop-firms/${firmSlug}`);
  revalidatePath("/account");
  revalidatePath("/account/saved-firms");
}
