// PURPOSE: Find accounts and let authorized staff change each user's single role.
// INPUTS/OUTPUTS: An optional name or email search returns the user table with role actions per row.
// DEPENDS ON: Prisma, the admin permission guard, UserRoleMenu, and shared form and table styles.
// USED BY: Authorized staff at /admin/users.
// NOTES: Search matches literal text. Long emails compact on mobile and stay visible in the role dialog.
import Link from "next/link";
import { Button } from "@/components/ui/core/button";
import { Tag } from "@/components/ui/core/tag";
import { TextField } from "@/components/ui/core/text";
import { requireAdminPermission } from "@/lib/access";
import { db } from "@/lib/db";
import { UserRoleMenu } from "./user-role-menu";

export const metadata = { title: "Users" };

export default async function Users({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdminPermission("user:assign");
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 120) : "";
  const literalQuery = query.replace(/[\\%_]/g, "\\$&");
  const [users, roles] = await Promise.all([
    db().user.findMany({
      where: query ? { OR: [
        { name: { contains: literalQuery, mode: "insensitive" } },
        { email: { contains: literalQuery, mode: "insensitive" } },
      ] } : undefined,
      select: { id: true, name: true, email: true, role: true },
      orderBy: { email: "asc" },
    }),
    db().role.findMany({ select: { key: true, name: true }, orderBy: { key: "asc" } }),
  ]);
  const roleNames = new Map(roles.map(role => [role.key, role.name]));
  const roleOptions = roles.map(role => ({ value: role.key, label: `${role.name} (${role.key})` }));
  return (
    <>
      <header className="admin-heading"><h1>Users</h1></header>
      <form action="/admin/users" className="admin-search">
        <label className="admin-field">
          Search users
          <TextField type="search" name="q" placeholder="Name or email" defaultValue={query} maxLength={120} />
        </label>
        <Button type="submit" variant="outline">Search</Button>
        {query && <Link href="/admin/users" className="admin-link admin-clear-search">Clear search</Link>}
      </form>
      {users.length === 0 ? <p className="text-muted">No users match that search.</p> : (
        <table className="admin-management-table admin-users-table" aria-label="Users">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Email</th>
              <th scope="col">Role</th>
              <th scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <th scope="row">{user.name || "Unnamed account"}</th>
                <td><span className="admin-user-email text-muted" title={user.email}>{user.email}</span></td>
                <td><Tag>{roleNames.get(user.role) ?? user.role}</Tag></td>
                <td><UserRoleMenu user={user} roles={roleOptions} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
