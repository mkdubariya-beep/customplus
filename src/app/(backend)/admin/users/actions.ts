// PURPOSE: Assign one existing role to a user and preserve an administrator.
// INPUTS/OUTPUTS: An account ID and role key update User.role and return form feedback.
// DEPENDS ON: The admin permission guard, Prisma transactions and the role foreign key.
// USED BY: /admin/users.
// NOTES: Serializable isolation protects the last administrator during concurrent demotions.
"use server";

import { revalidatePath } from "next/cache";
import type { FormResult } from "@/components/action-form";
import { requireAdminPermission } from "@/lib/access";
import { db } from "@/lib/db";
import { field, prismaErrorCode } from "@/lib/form-data";

export async function assignRole(_previous: FormResult, form: FormData): Promise<FormResult> {
  await requireAdminPermission("user:assign");
  const id = field(form, "id");
  const role = field(form, "role");
  if (!id || !role) return { error: "Select a user and a role." };
  try {
    const problem = await db().$transaction(async (tx) => {
      const target = await tx.user.findUnique({ where: { id }, select: { role: true } });
      if (!target) return "This account was removed.";
      if (target.role === "ADMIN" && role !== "ADMIN") {
        const admins = await tx.user.count({ where: { role: "ADMIN" } });
        if (admins <= 1) return "Assign another administrator before changing this role.";
      }
      await tx.user.update({ where: { id }, data: { role } });
      return null;
    }, { isolationLevel: "Serializable" });
    if (problem) return { error: problem };
  } catch (error) {
    if (prismaErrorCode(error) === "P2003") return { error: "This role was removed. Reload the role list." };
    if (prismaErrorCode(error) === "P2034") return { error: "Another assignment changed concurrently. Please retry." };
    throw error;
  }
  revalidatePath("/admin/users");
  revalidatePath("/admin/roles");
  revalidatePath("/admin");
  return { success: "Role assigned." };
}
