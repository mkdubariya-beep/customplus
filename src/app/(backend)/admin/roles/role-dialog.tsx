// PURPOSE: Open the shared modal for creating a role or managing an existing one.
// INPUTS/OUTPUTS: An optional role summary renders a trigger, permission details, and catalog forms.
// DEPENDS ON: React, Modal, Button, TextField, ActionForm, and the guarded role Server Actions.
// USED BY: The Roles table and its New role button.
// NOTES: Permission grants are read-only. Assigned and protected roles cannot be deleted here.
"use client";

import { useState } from "react";
import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/core/button";
import { Icon } from "@/components/ui/core/icon";
import { Modal } from "@/components/ui/core/modal";
import { TextField } from "@/components/ui/core/text";
import { deleteRole, saveRole } from "./actions";

type RoleSummary = {
  key: string;
  name: string;
  permissions: string[];
  userCount: number;
  protectedRole: boolean;
};

export function RoleDialog({ role }: { role?: RoleSummary }) {
  const [open, setOpen] = useState(false);
  const title = role ? `Manage ${role.name}` : "New role";

  return (
    <>
      {role ? (
        <Button type="button" variant="outline" aria-label={`Manage ${role.name} (${role.key})`} onClick={() => setOpen(true)}>
          Manage
        </Button>
      ) : (
        <Button type="button" onClick={() => setOpen(true)}><Icon name="plus" />New role</Button>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={title} className="wrap-anywhere">
        {role ? <ManageRole role={role} /> : <CreateRole />}
      </Modal>
    </>
  );
}

function CreateRole() {
  return (
    <ActionForm action={saveRole}>
      <input type="hidden" name="mode" value="create" />
      <div className="admin-field">
        <label htmlFor="new-role-key">Role key</label>
        <TextField data-autofocus id="new-role-key" name="key" aria-describedby="role-key-hint"
          pattern="[A-Z][A-Z0-9_]{0,39}" maxLength={40} placeholder="COPY_EDITOR" required />
        <p id="role-key-hint" className="text-xs font-normal text-muted">
          Start with an uppercase letter. Use uppercase letters, numbers, and underscores. The key is permanent.
        </p>
      </div>
      <label className="admin-field">
        Display name
        <TextField name="name" maxLength={80} required />
      </label>
      <p className="text-sm text-muted">Permissions for the role key are defined in server code.</p>
      <Button type="submit">Create role</Button>
    </ActionForm>
  );
}

function ManageRole({ role }: { role: RoleSummary }) {
  return (
    <div className="grid gap-5">
      <dl className="grid grid-cols-2 gap-3 rounded-ui border border-line bg-surface px-3 py-2.5 text-sm">
        <div><dt className="text-muted">Role key</dt><dd><code>{role.key}</code></dd></div>
        <div><dt className="text-muted">Assigned users</dt><dd>{role.userCount}</dd></div>
      </dl>
      <section>
        <h3 className="mb-1 text-sm font-semibold">Permissions</h3>
        {role.permissions.length ? (
          <ul className="grid gap-1 text-sm">
            {role.permissions.map(label => (
              <li key={label} className="flex items-center gap-2">
                <Icon name="check" className="text-accent" />{label}
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted">No permissions assigned.</p>}
      </section>
      <ActionForm action={saveRole} className="border-t border-line pt-4">
        <input type="hidden" name="mode" value="rename" />
        <input type="hidden" name="key" value={role.key} />
        <label className="admin-field">
          Display name
          <TextField data-autofocus name="name" required maxLength={80} defaultValue={role.name} />
        </label>
        <Button type="submit">Save name</Button>
      </ActionForm>
      {role.protectedRole ? <p className="text-sm text-muted">This role is required for account setup.</p> : (
        <div className="border-t border-line pt-4">
          <ActionForm action={deleteRole}>
            <input type="hidden" name="key" value={role.key} />
            {role.userCount > 0 && <p className="text-sm text-muted">Reassign this role’s users before deleting it.</p>}
            <Button type="submit" variant="outline" className="admin-danger" disabled={role.userCount > 0}>Delete role</Button>
          </ActionForm>
        </div>
      )}
    </div>
  );
}
