// PURPOSE: Open the row actions menu and the shared Change role dialog.
// INPUTS/OUTPUTS: A user summary and available roles render a menu and submit a role assignment.
// DEPENDS ON: Radix DropdownMenu, shared Modal and SelectField, ActionForm, and assignRole.
// USED BY: Rows in the /admin/users table.
// NOTES: Menu focus returns to the row trigger before the modal opens so it can restore focus on close.
"use client";

import { useId, useRef, useState } from "react";
import { DropdownMenu } from "radix-ui";
import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/core/button";
import { Icon } from "@/components/ui/core/icon";
import { Modal } from "@/components/ui/core/modal";
import { SelectField } from "@/components/ui/core/select-field";
import { assignRole } from "./actions";

export function UserRoleMenu({ user, roles }: {
  user: { id: string; name: string; email: string; role: string };
  roles: { label: string; value: string }[];
}) {
  const [editing, setEditing] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const openAfterMenu = useRef(false);
  const selectId = useId();

  return (
    <>
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger
          ref={trigger}
          aria-label={`Actions for ${user.email}`}
          className="inline-grid size-9 place-items-center rounded-ui border border-line text-muted hover:bg-surface-raised hover:text-cream data-[state=open]:bg-surface-raised data-[state=open]:text-cream"
        >
          <Icon name="more" />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            sideOffset={6}
            collisionPadding={12}
            className="glass-surface glass-panel z-[var(--z-dropdown)] min-w-36 rounded-ui p-1 text-sm text-cream"
            onCloseAutoFocus={event => {
              if (!openAfterMenu.current) return;
              event.preventDefault();
              openAfterMenu.current = false;
              trigger.current?.focus({ preventScroll: true });
              setEditing(true);
            }}
          >
            <DropdownMenu.Item
              onSelect={() => { openAfterMenu.current = true; }}
              className="flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2 outline-none data-[highlighted]:bg-surface-raised data-[highlighted]:text-accent"
            >
              <Icon name="user" />Change role
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <Modal open={editing} title="Change role" className="wrap-anywhere" onClose={() => setEditing(false)}>
        <div className="mb-4 border-b border-line pb-3">
          <p className="font-semibold">{user.name || user.email}</p>
          {user.name && <p className="text-sm text-muted">{user.email}</p>}
        </div>
        <ActionForm action={assignRole}>
          <input type="hidden" name="id" value={user.id} />
          <div className="admin-field field">
            <label htmlFor={selectId}>Role</label>
            <SelectField key={user.role} id={selectId} name="role" defaultValue={user.role} options={roles} />
          </div>
          <Button type="submit">Assign role</Button>
        </ActionForm>
      </Modal>
    </>
  );
}
