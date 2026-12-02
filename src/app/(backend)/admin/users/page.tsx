// PURPOSE: Find accounts and let authorized staff change each user's single role.
// INPUTS/OUTPUTS: An optional name or email search returns account rows and assignment forms.
// DEPENDS ON: Prisma, the admin permission guard, Hub Theme controls and the assignRole Server Action.
// USED BY: Authorized staff at /admin/users.
// NOTES: Search matches literal text. Role assignment uses a themed native select.
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/core/button";
import { Tag } from "@/components/ui/core/tag";
import { TextField } from "@/components/ui/core/text";
import { requireAdminPermission } from "@/lib/access";
import { db } from "@/lib/db";
import { assignRole } from "./actions";

export const metadata = { title: "People" };

export default async function People({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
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
  return (
    <>
      <header className="admin-heading"><h1>People</h1></header>
      <section className="admin-card glass-surface rounded-ui" aria-label="Accounts">
        <form action="/admin/users" className="admin-search">
          <label className="admin-field">
            Search people
            <TextField type="search" name="q" placeholder="Name or email" defaultValue={query} maxLength={120} />
          </label>
          <Button type="submit" variant="outline">Search</Button>
          {query && <Link href="/admin/users" className="admin-link admin-clear-search">Clear search</Link>}
        </form>
        {users.length === 0 ? <p className="text-muted">No people match that search.</p> : (
          <ul className="admin-list">
            {users.map(user => (
              <li className="admin-person" key={user.id}>
                <div>
                  <h2>{user.name}</h2>
                  <p>{user.email}</p>
                  <Tag><code>{user.role}</code></Tag>
                </div>
                <ActionForm action={assignRole} className="admin-inline-form">
                  <input type="hidden" name="id" value={user.id} />
                  <label className="admin-field" htmlFor={`role-${user.id}`}>
                    Role
                    <select className="admin-select" id={`role-${user.id}`} name="role" defaultValue={user.role}>
                      {roles.map(role => <option value={role.key} key={role.key}>{role.name} ({role.key})</option>)}
                    </select>
                  </label>
                  <Button type="submit" variant="outline">Assign role</Button>
                </ActionForm>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
