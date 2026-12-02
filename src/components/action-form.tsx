// PURPOSE: Render an admin form with pending and accessible per-form feedback.
// INPUTS/OUTPUTS: A Server Action and child controls produce a form and its latest result.
// DEPENDS ON: React useActionState, native FormData, Hub Theme Alert and admin form styles.
// USED BY: Editorial, role management and user assignment forms.
// NOTES: A native fieldset disables all controls while the request is pending.
"use client";

import { useActionState, type ReactNode } from "react";
import { Alert } from "@/components/ui/core/alert";

export type FormResult = { error: string } | { success: string } | null;
type Action = (previous: FormResult, form: FormData) => Promise<FormResult>;

export function ActionForm({ action, children, className }: {
  action: Action;
  children: ReactNode;
  className?: string;
}) {
  const [result, submit, pending] = useActionState(action, null);
  return (
    <form action={submit} className={className} aria-busy={pending}>
      <fieldset disabled={pending} className="admin-form-fields">{children}</fieldset>
      {!pending && result && (
        <div className="mt-3">
          {"error" in result
            ? <Alert tone="error">{result.error}</Alert>
            : <Alert tone="success">{result.success}</Alert>}
        </div>
      )}
    </form>
  );
}
