// PURPOSE: List roles, assignment counts, and deployed permissions in a staff table.
// INPUTS/OUTPUTS: Database role summaries render a catalog with create and manage controls.
// DEPENDS ON: Prisma, the admin permission guard, the permission map, RoleDialog, and shared management-table styles.
// USED BY: Authorized staff at /admin/roles.
// NOTES: The server resolves permission labels and marks the roles protected from deletion.
import { Tag } from "@/components/ui/core/tag";
import { requireAdminPermission } from "@/lib/access";
import { db } from "@/lib/db";
import { isReservedRole, permissionLabels, permissionsFor } from "@/lib/permissions";
import { RoleDialog } from "./role-dialog";

export const metadata = { title: "Roles" };

export default async function Roles() {
  await requireAdminPermission("role:manage");
  const roles = await db().role.findMany({
    select: { key: true, name: true, _count: { select: { users: true } } },
    orderBy: { key: "asc" },
  });

  return (
    <>
      <header className="admin-heading">
        <h1>Roles</h1>
        <RoleDialog />
      </header>
      <table className="admin-management-table admin-roles-table" aria-label="Role catalog">
        <thead>
          <tr>
            <th scope="col">Role</th>
            <th scope="col">Users</th>
            <th scope="col" className="admin-role-permissions">Permissions</th>
            <th scope="col"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {roles.map(({ key, name, _count }) => {
            const permissions = permissionsFor(key).map(permission => permissionLabels[permission]);
            return (
              <tr key={key}>
                <th scope="row">
                  <span className="admin-role-name">{name}</span>
                  <code>{key}</code>
                </th>
                <td className="admin-role-count">{_count.users}</td>
                <td className="admin-role-permissions">
                  {permissions.length ? (
                    <ul className="admin-permissions">
                      {permissions.map(label => <li key={label}><Tag>{label}</Tag></li>)}
                    </ul>
                  ) : <span className="text-muted">None</span>}
                </td>
                <td>
                  <RoleDialog role={{ key, name, permissions, userCount: _count.users, protectedRole: isReservedRole(key) }} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
