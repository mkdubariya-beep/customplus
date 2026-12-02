// PURPOSE: Create, rename and delete entries in the database role catalog.
// INPUTS/OUTPUTS: Administrator forms change role metadata, refresh affected views, and return feedback.
// DEPENDS ON: The admin permission guard, Prisma and the User.role foreign key.
// USED BY: /admin/roles.
// NOTES: Keys are immutable. The default role, bootstrap role and assigned roles survive deletion.
"use server";

import { revalidatePath } from "next/cache";
import type { FormResult } from "@/components/action-form";
import { requireAdminPermission } from "@/lib/access";
import { db } from "@/lib/db";
import { field, prismaErrorCode } from "@/lib/form-data";
import { isReservedRole } from "@/lib/permissions";

export async function saveRole(_previous: FormResult, form: FormData): Promise<FormResult> {
  await requireAdminPermission("role:manage");
  const key = field(form, "key");
  const name = field(form, "name");
  const mode = field(form, "mode");
  if (!/^[A-Z][A-Z0-9_]{0,39}$/.test(key) || !name || name.length > 80) {
    return { error: "Use an uppercase key of up to 40 letters, digits or underscores, and a name of 1–80 characters." };
  }
  try {
    if (mode === "create") await db().role.create({ data: { key, name } });
    else if (mode === "rename") await db().role.update({ where: { key }, data: { name } });
    else return { error: "Unknown role operation." };
  } catch (error) {
    if (prismaErrorCode(error) === "P2002") return { error: "This role key already exists." };
    if (prismaErrorCode(error) === "P2025") return { error: "This role was removed. Reload the catalog." };
    throw error;
  }
  revalidatePath("/admin/roles");
  revalidatePath("/admin/users");
  if (mode === "create") revalidatePath("/admin");
  return { success: mode === "create" ? "Role created." : "Role renamed." };
}

export async function deleteRole(_previous: FormResult, form: FormData): Promise<FormResult> {
  await requireAdminPermission("role:manage");
  const key = field(form, "key");
  if (isReservedRole(key)) return { error: "This role is required for account setup." };
  try {
    await db().role.delete({ where: { key } });
  } catch (error) {
    if (prismaErrorCode(error) === "P2003") return { error: "Reassign all users before deleting this role." };
    if (prismaErrorCode(error) === "P2025") return { error: "This role was already removed." };
    throw error;
  }
  revalidatePath("/admin/roles");
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { success: "Role deleted." };
}
