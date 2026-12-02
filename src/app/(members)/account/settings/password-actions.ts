// PURPOSE: Update the verified member's existing password through Better Auth.
// INPUTS/OUTPUTS: The current password, new password and confirmation produce secure update feedback.
// DEPENDS ON: The verified-session guard, Next.js request headers and Better Auth.
// USED BY: The password form in /account/settings.
// NOTES: Better Auth checks the current password and writes the password hash.
"use server";

import { headers } from "next/headers";
import { requireUser } from "@/lib/access";
import { getAuth } from "@/lib/auth";

export type PasswordState = { message?: string; error?: string };

export async function updatePassword(_previous: PasswordState, form: FormData): Promise<PasswordState> {
  await requireUser();
  const currentPassword = form.get("currentPassword");
  const newPassword = form.get("newPassword");
  if (typeof currentPassword !== "string" || !currentPassword || currentPassword.length > 128) {
    return { error: "Enter your current password." };
  }
  if (typeof newPassword !== "string" || newPassword.length < 8 || newPassword.length > 128) {
    return { error: "Enter a new password between 8 and 128 characters." };
  }
  if (form.get("confirmPassword") !== newPassword) return { error: "The new passwords must match." };

  try {
    await getAuth().api.changePassword({ headers: await headers(), body: { currentPassword, newPassword } });
  } catch {
    return { error: "Your password could not be updated. Check your current password and try again." };
  }
  return { message: "Password updated." };
}
