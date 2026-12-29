// PURPOSE: Show the staff dashboard with workspace totals, recent activity, and publishing status.
// INPUTS/OUTPUTS: Search and status filters read permission-scoped posts and render the overview.
// DEPENDS ON: The admin guard, Prisma, Card, AdminActivityFilters, AdminPostTable, and admin-overview.css.
// USED BY: /admin and the staff sign-in redirect.
// NOTES: Staff who cannot publish see their own posts. Post creation starts in Editorial.
import Link from "next/link";
import type { ComponentProps } from "react";
import { Alert } from "@/components/ui/core/alert";
import { Button } from "@/components/ui/core/button";
import { Card } from "@/components/ui/core/card";
import { Icon } from "@/components/ui/core/icon";
import { TextField } from "@/components/ui/core/text";
import { requireAdminArea } from "@/lib/access";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { AdminActivityFilters } from "./admin-activity-filters";
import { AdminPostTable } from "./admin-post-table";
import "./admin-overview.css";

export const metadata = { title: "Admin overview" };

const numberFormat = new Intl.NumberFormat("en");
type ActivityStatus = "all" | "drafts" | "published";

function overviewHref(status: ActivityStatus, query: string) {
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (query) params.set("q", query);
  const search = params.toString();
  return search ? `/admin?${search}` : "/admin";
}

export default async function AdminOverview({ searchParams }: {
  searchParams: Promise<{ denied?: string; status?: string; q?: string }>;
}) {
  const user = await requireAdminArea();
  const { denied, status, q } = await searchParams;
  const active: ActivityStatus = status === "drafts" || status === "published" ? status : "all";
  const query = typeof q === "string" ? q.trim().slice(0, 120) : "";
  const literalQuery = query.replace(/[\\%_]/g, "\\$&");
  const canWrite = can(user.role, "post:draft");
  const canPublish = can(user.role, "post:publish");
  const editorial = canWrite || canPublish;
  const draftList = canPublish ? "/admin/editorial?scope=review" : "/admin/editorial?scope=mine";
  const postScope = canPublish ? {} : { authorId: user.id };
  const prisma = db();
  const [drafts, published, posts, users, roles] = await Promise.all([
    editorial ? prisma.post.count({ where: { ...postScope, publishedAt: null } }) : 0,
    editorial ? prisma.post.count({ where: { ...postScope, publishedAt: { not: null } } }) : 0,
    editorial ? prisma.post.findMany({
      where: {
        ...postScope,
        publishedAt: active === "drafts" ? null : active === "published" ? { not: null } : undefined,
        ...(query && { title: { contains: literalQuery, mode: "insensitive" as const } }),
      },
      select: { id: true, slug: true, title: true, publishedAt: true, updatedAt: true, author: { select: { name: true } } },
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      take: 8,
    }) : [],
    can(user.role, "user:assign") ? prisma.user.count() : null,
    can(user.role, "role:manage") ? prisma.role.count() : null,
  ]);

  const metrics: { label: string; value: number | null; icon: ComponentProps<typeof Icon>["name"]; href?: string }[] = [
    { label: canPublish ? "Drafts to review" : "Your drafts", value: editorial ? drafts : null, icon: "tag", href: draftList },
    { label: canPublish ? "Published posts" : "Your published posts", value: editorial ? published : null, icon: "check" },
    { label: "Users", value: users, icon: "user", href: "/admin/users" },
    { label: "Roles", value: roles, icon: "sliders", href: "/admin/roles" },
  ];
  const total = drafts + published;
  const filters = [
    { key: "all", label: "All", count: total },
    { key: "drafts", label: "Drafts", count: drafts },
    { key: "published", label: "Published", count: published },
  ] as const;
  const publishedPercent = total ? published / total * 100 : 0;

  return (
    <>
      <header className="admin-heading">
        <div>
          <p className="admin-crumb">Staff workspace</p>
          <h1>Overview</h1>
        </div>
      </header>
      {denied === "1" && <Alert className="admin-notice" tone="error">This action requires an additional permission.</Alert>}
      {metrics.some(metric => metric.value !== null) && (
        <div className="admin-metrics" role="group" aria-label="Workspace totals">
          {metrics.map(({ label, value, href, icon }) => value !== null && (
            <Card className="admin-metric" key={label}>
              <dl>
                <dt>{href ? <Link href={href} className="admin-link">{label}</Link> : label}</dt>
                <dd>{numberFormat.format(value)}</dd>
              </dl>
              <span className="admin-metric-icon"><Icon name={icon} /></span>
            </Card>
          ))}
        </div>
      )}
      {editorial && (
        <div className="admin-overview-grid">
          <Card className="admin-card admin-activity" role="region" aria-labelledby="activity-heading">
            <div className="admin-card-heading">
              <div>
                <h2 id="activity-heading">Editorial activity</h2>
                <p className="admin-activity-scope">{canPublish ? "Recent posts across all authors" : "Your recent posts"}</p>
              </div>
              <Button href="/admin/editorial" variant="text">Open Editorial</Button>
            </div>
            <div className="admin-activity-controls">
              <AdminActivityFilters
                value={active}
                options={filters.map(({ key, label, count }) => ({
                  value: key,
                  label: label + " " + numberFormat.format(count),
                  href: overviewHref(key, query),
                }))}
              />
              <form action="/admin" role="search" className="admin-activity-search">
                {active !== "all" && <input type="hidden" name="status" value={active} />}
                <TextField key={query} type="search" name="q" aria-label="Search post titles" placeholder="Search titles" maxLength={120} defaultValue={query} />
                <Button type="submit" variant="outline" aria-label="Search posts"><Icon name="search" /></Button>
                {query && <Link href={overviewHref(active, "")} className="admin-link admin-activity-clear">Clear</Link>}
              </form>
            </div>
            {posts.length === 0 ? (
              <p className="admin-activity-empty">{query || active !== "all" ? "No posts match these filters." : "No posts yet."}</p>
            ) : (
              <AdminPostTable label="Recent posts" posts={posts} />
            )}
          </Card>
          <aside className="admin-insights" aria-label="Editorial status">
            <Card className="admin-card admin-progress" role="region" aria-labelledby="publishing-heading">
              <div className="admin-progress-heading">
                <h2 id="publishing-heading">Publishing status</h2>
                <span>{numberFormat.format(total)} total</span>
              </div>
              <div className="admin-progress-track" data-empty={!total || undefined} aria-hidden="true">
                <span style={{ width: `${publishedPercent}%` }} />
              </div>
              <dl className="admin-progress-legend">
                <div><dt>Published</dt><dd>{numberFormat.format(published)}</dd></div>
                <div><dt>Drafts</dt><dd>{numberFormat.format(drafts)}</dd></div>
              </dl>
            </Card>
            <Card className="admin-card admin-queue" tone="alternate" role="region" aria-labelledby="queue-heading">
              <div className="admin-queue-icon"><Icon name="columns" /></div>
              <h2 id="queue-heading">{canPublish ? "Review queue" : "Draft queue"}</h2>
              <p>{drafts
                ? `${numberFormat.format(drafts)} ${drafts === 1 ? "draft" : "drafts"} ${canPublish ? "waiting for review" : "you can continue editing"}.`
                : canPublish ? "The review queue is clear." : "You have no drafts in progress."}</p>
              <Button href={drafts ? draftList : "/admin/editorial"} variant="outline">
                {drafts ? canPublish ? "Review drafts" : "View your drafts" : "Go to Editorial"}
              </Button>
            </Card>
          </aside>
        </div>
      )}
    </>
  );
}
