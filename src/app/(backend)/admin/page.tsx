// PURPOSE: Show staff a live overview of the editorial and account data they can access.
// INPUTS/OUTPUTS: The current staff role scopes database counts and recent drafts.
// DEPENDS ON: The admin guard, permission map, Prisma, editorial routes and Hub Theme controls.
// USED BY: /admin and the staff sign-in redirect.
// NOTES: Editors see their own post totals. People and role totals require their management permissions.
import Link from "next/link";
import { Alert } from "@/components/ui/core/alert";
import { Button } from "@/components/ui/core/button";
import { requireAdminArea } from "@/lib/access";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";

export const metadata = { title: "Admin overview" };

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireAdminArea();
  const canWrite = can(user.role, "post:draft");
  const canPublish = can(user.role, "post:publish");
  const editorial = canWrite || canPublish;
  const postScope = canPublish ? {} : { authorId: user.id };
  const draftsWhere = { ...postScope, publishedAt: null };
  const prisma = db();
  const [draftCount, publishedCount, recentDrafts, peopleCount, roleCount] = await Promise.all([
    editorial ? prisma.post.count({ where: draftsWhere }) : null,
    editorial ? prisma.post.count({ where: { ...postScope, publishedAt: { not: null } } }) : null,
    editorial ? prisma.post.findMany({
      where: draftsWhere,
      select: { id: true, title: true, updatedAt: true, author: { select: { name: true } } },
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      take: 5,
    }) : [],
    can(user.role, "user:assign") ? prisma.user.count() : null,
    can(user.role, "role:manage") ? prisma.role.count() : null,
  ]);
  const metrics = [
    { label: canPublish ? "Drafts to review" : "Your drafts", value: draftCount, href: "/admin/editorial#drafts" },
    { label: canPublish ? "Published posts" : "Your published posts", value: publishedCount },
    { label: "People", value: peopleCount, href: "/admin/users" },
    { label: "Roles", value: roleCount, href: "/admin/roles" },
  ];
  const { denied } = await searchParams;

  return (
    <>
      <header className="admin-heading">
        <h1>Overview</h1>
        {canWrite && <Button href="/admin/editorial#new-draft" arrow={false}>New draft</Button>}
      </header>
      {denied === "1" && <Alert className="admin-notice" tone="error">This action requires an additional permission.</Alert>}
      {metrics.some(metric => metric.value !== null) && (
        <dl className="admin-metrics" aria-label="Workspace totals">
          {metrics.map(({ label, value, href }) => value !== null && (
            <div className="admin-metric glass-surface rounded-ui" key={label}>
              <dt>{href ? <Link href={href} className="admin-link">{label}</Link> : label}</dt>
              <dd>{value.toLocaleString("en")}</dd>
            </div>
          ))}
        </dl>
      )}
      {editorial && <section className="admin-card glass-surface rounded-ui" aria-labelledby="recent-drafts">
        <div className="admin-card-heading">
          <h2 id="recent-drafts">Recent drafts</h2>
          <Button href="/admin/editorial#drafts" variant="text">View all drafts</Button>
        </div>
        {recentDrafts.length === 0 ? <p className="text-muted">No drafts yet.</p> : (
          <ul className="admin-list">
            {recentDrafts.map(draft => (
              <li className="admin-draft-summary" key={draft.id}>
                <div>
                  <Link className="admin-link" href={`/admin/editorial#draft-${draft.id}`}>{draft.title}</Link>
                  <small>{draft.author.name}</small>
                </div>
                <time dateTime={draft.updatedAt.toISOString()}>{dateFormat.format(draft.updatedAt)}</time>
              </li>
            ))}
          </ul>
        )}
      </section>}
    </>
  );
}
