// PURPOSE: Render a responsive staff table for drafts and published posts.
// INPUTS/OUTPUTS: Authorized post summaries render titles, authors, status tags, and modified dates.
// DEPENDS ON: Next.js Link, the shared Tag, and admin.css.
// USED BY: Admin Overview and Editorial.
// NOTES: Drafts open the staff review page. Published titles open their stable public URLs.
import Link from "next/link";
import { Tag } from "@/components/ui/core/tag";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

type PostSummary = {
  id: string;
  title: string;
  slug: string;
  updatedAt: Date;
  publishedAt: Date | null;
  author: { name: string };
};

function PostDate({ date }: { date: Date }) {
  return <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time>;
}

export function AdminPostTable({ label, posts }: { label: string; posts: PostSummary[] }) {
  return (
    <table className="admin-post-table" aria-label={label}>
      <thead>
        <tr><th scope="col">Title</th><th scope="col">Status</th><th scope="col" className="admin-updated">Updated</th></tr>
      </thead>
      <tbody>
        {posts.map(post => (
          <tr key={post.id}>
            <td>
              <Link className="admin-post-title" href={post.publishedAt ? `/blog/${post.slug}` : `/admin/editorial/${post.id}`}>
                {post.title}
              </Link>
              <small>{post.author.name}<span className="admin-mobile-date"> · <PostDate date={post.updatedAt} /></span></small>
            </td>
            <td>
              <span className="admin-post-status" data-status={post.publishedAt ? "published" : "draft"}>
                <Tag>{post.publishedAt ? "Published" : "Draft"}</Tag>
              </span>
            </td>
            <td className="admin-updated"><PostDate date={post.updatedAt} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
