// PURPOSE: Show the themed form for changing an existing password.
// INPUTS/OUTPUTS: Three password fields submit to Better Auth and render pending, error and success feedback.
// DEPENDS ON: React action state, themed Button and TextField, and the password server action.
// USED BY: /account/settings for members with a password credential.
// NOTES: Submission requires the existing password and a matching confirmation.
"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/core/button";
import { TextField } from "@/components/ui/core/text";
import { updatePassword } from "./password-actions";

export function PasswordForm() {
  const [result, action, pending] = useActionState(updatePassword, {});
  return (
    <form action={action} aria-labelledby="update-password"
      className="grid min-w-0 gap-3 border-t border-line py-4 [--text-field-background:var(--color-surface)] [--text-field-border:var(--color-line)] lg:grid-cols-3">
      <label className="grid gap-1.5">
        <span className="font-medium">Current password</span>
        <TextField name="currentPassword" type="password" autoComplete="current-password" required maxLength={128} />
      </label>
      <label className="grid gap-1.5">
        <span className="font-medium">New password</span>
        <TextField name="newPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={128} />
      </label>
      <label className="grid gap-1.5">
        <span className="font-medium">Confirm new password</span>
        <TextField name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={128} />
      </label>
      <div className="mt-1 flex flex-wrap items-center gap-3 lg:col-span-3">
        <Button type="submit" variant="outline" disabled={pending} className="border-line disabled:text-muted">
          {pending ? "Updating…" : "Update password"}
        </Button>
        {result.message && <p role="status" className="text-sm text-accent">{result.message}</p>}
        {result.error && <p role="alert" className="text-sm text-error">{result.error}</p>}
      </div>
    </form>
  );
}
