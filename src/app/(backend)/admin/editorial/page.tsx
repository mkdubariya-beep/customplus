// PURPOSE: List draft and published posts in the staff Editorial table.
// INPUTS/OUTPUTS: A verified staff user and optional scope produce a permission-filtered post list.
// DEPENDS ON: Prisma, the permission guards, AdminPostTable, and the shared filter and card controls.
// USED BY: /admin/editorial and the staff navigation.
// NOTES: Editors see their own posts. The review filter lists drafts that a publisher can review.
import { redirect } from "next/navigation";
import { Alert } from "@/components/ui/core/alert";
import { Button } from "@/components/ui/core/button";
import { Card } from "@/components/ui/core/card";
import { Icon } from "@/components/ui/core/icon";
import { requireAdminArea } from "@/lib/access";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { AdminActivityFilters } from "../admin-activity-filters";
import { AdminPostTable } from "../admin-post-table";

export const metadata = { title: "Editorial" };

export default async function Editorial({ searchParams }: { searchParams: Promise<{ published?: string; scope?: string }> }) {
  const user = await requireAdminArea();
  const write = can(user.role, "post:draft");
  const publish = can(user.role, "post:publish");
  if (!write && !publish) redirect("/admin?denied=1");

  const { published, scope } = await searchParams;
  const mine = scope === "mine";
  const review = scope === "review" && publish;
  const posts = await db().post.findMany({
    where: {
      ...((mine || !publish) && { authorId: user.id }),
      ...((mine || review) && { publishedAt: null }),
    },
    select: { id: true, slug: true, title: true, updatedAt: true, publishedAt: true, author: { select: { name: true } } },
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });
  const filters = [
    { value: "all", label: "All posts", href: "/admin/editorial" },
    { value: "mine", label: "My drafts", href: "/admin/editorial?scope=mine" },
  ];
  if (publish) filters.push({ value: "review", label: "Review queue", href: "/admin/editorial?scope=review" });

  return (
    <>
      <header className="admin-heading">
        <h1>Editorial</h1>
        {write && <Button href="/admin/editorial/new" arrow={false}><Icon name="plus" />New post</Button>}
      </header>
      {publish && published === "1" && <Alert className="admin-notice" tone="success">Post published to the blog.</Alert>}
      <Card className="admin-card" role="region" aria-labelledby="editorial-posts-heading">
        <div className="admin-card-heading">
          <h2 id="editorial-posts-heading">{mine ? "Your drafts" : review ? "Drafts for review" : "Posts"}</h2>
          <AdminActivityFilters label="Filter posts" value={mine ? "mine" : review ? "review" : "all"} options={filters} />
        </div>
        {posts.length ? <AdminPostTable label="Editorial posts" posts={posts} /> : (
          <p className="text-muted">{mine || review ? "No drafts to show." : "No posts yet."}</p>
        )}
      </Card>
    </>
  );
}
