// PURPOSE: Display role cards with deployed permissions, assignment counts and management forms.
// INPUTS/OUTPUTS: Catalog rows, user counts and TypeScript grants produce the role controls.
// DEPENDS ON: Prisma, the admin permission guard, the permission map, Hub Theme controls and the role Server Actions.
// USED BY: Authorized staff at /admin/roles.
// NOTES: Only the display name changes on rename. Keys bind assignments to deployed rules.
import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/core/button";
import { Card } from "@/components/ui/core/card";
import { Tag } from "@/components/ui/core/tag";
import { TextField } from "@/components/ui/core/text";
import { requireAdminPermission } from "@/lib/access";
import { db } from "@/lib/db";
import { isReservedRole, permissionLabels, permissionsFor } from "@/lib/permissions";
import { deleteRole, saveRole } from "./actions";

export const metadata = { title: "Roles" };

export default async function Roles() {
  await requireAdminPermission("role:manage");
  const roles = await db().role.findMany({
    select: { key: true, name: true, _count: { select: { users: true } } },
    orderBy: { key: "asc" },
  });
  return (
    <>
      <header className="admin-heading"><h1>Roles</h1></header>
      <section className="admin-card glass-surface rounded-ui">
        <h2>Create role</h2>
        <p className="text-muted">Role keys are permanent. Permissions are defined in server code.</p>
        <ActionForm action={saveRole} className="admin-inline-form">
          <input type="hidden" name="mode" value="create" />
          <label className="admin-field">
            Role key
            <TextField name="key" pattern="[A-Z][A-Z0-9_]{0,39}" maxLength={40} placeholder="COPY_EDITOR" required />
          </label>
          <label className="admin-field">
            Display name
            <TextField name="name" maxLength={80} required />
          </label>
          <Button type="submit">Create role</Button>
        </ActionForm>
      </section>
      <div className="admin-role-grid">
        {roles.map((role) => {
          const permissions = permissionsFor(role.key);
          return (
            <Card key={role.key} className="admin-card">
              <div className="admin-card-heading">
                <h2>{role.name}</h2>
                <Tag>{role._count.users} assigned</Tag>
              </div>
              <div className="admin-role-details">
                <code>{role.key}</code>
                {permissions.length ? (
                  <ul className="admin-permissions" aria-label="Permissions">
                    {permissions.map(permission => <li key={permission}><Tag>{permissionLabels[permission]}</Tag></li>)}
                  </ul>
                ) : <p className="text-muted">No assigned permissions.</p>}
                <ActionForm action={saveRole} className="admin-inline-form">
                  <input type="hidden" name="mode" value="rename" />
                  <input type="hidden" name="key" value={role.key} />
                  <label className="admin-field">
                    Display name
                    <TextField name="name" required maxLength={80} defaultValue={role.name} />
                  </label>
                  <Button type="submit" variant="outline">Rename</Button>
                </ActionForm>
                {!isReservedRole(role.key) && <ActionForm action={deleteRole}>
                  <input type="hidden" name="key" value={role.key} />
                  <Button type="submit" variant="outline" className="admin-danger" disabled={role._count.users > 0}>
                    Delete role
                  </Button>
                </ActionForm>}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
