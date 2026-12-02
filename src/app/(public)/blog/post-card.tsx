// PURPOSE: Renders an article as a compact customplus resource card.
// INPUTS/OUTPUTS: Accepts a BlogPostPreview and renders a linked title, description, topic, and reading time.
// DEPENDS ON: Next.js Link, core Icon, and theme tokens.
// USED BY: Home, the News and guides index, and related articles on detail pages.
// NOTES: Topic icons distinguish resources. The title supplies the accessible link name.

import Link from "next/link";
import { Icon } from "@/components/ui/core/icon";
import type { BlogPostPreview } from "./posts";

const categoryIcons = {
  "customplus updates": "columns",
  "Firm guides": "check",
  "Trading rules": "sliders",
  "Funded accounts": "calendar",
} as const;

export function PostCard({ post }: { post: BlogPostPreview }) {
  const titleId = "post-" + post.slug;
  const categoryIcon = Object.hasOwn(categoryIcons, post.category)
    ? categoryIcons[post.category as keyof typeof categoryIcons] : "tag";

  return (
    <Link href={`/blog/${post.slug}`} aria-labelledby={titleId}
      className="group block h-full min-w-0 rounded-ui focus-visible:outline-offset-4">
      <article className="flex h-full min-w-0 flex-col gap-3 rounded-ui border border-line bg-surface p-4 group-hover:border-accent/40 group-hover:bg-surface-raised motion-safe:transition-colors sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-ui bg-accent-start/10 text-accent">
              <Icon name={categoryIcon} className="size-4!" />
            </span>
            <p className="text-xs font-medium text-accent">{post.category}</p>
          </div>
          <Icon className="size-4! text-muted group-hover:text-accent" />
        </div>
        <div className="space-y-1.5">
          <h3 id={titleId} className="text-pretty text-[length:var(--text-h3)] leading-snug tracking-tight">{post.title}</h3>
          <p className="text-sm leading-relaxed text-muted">{post.summary}</p>
        </div>
        <p className="mt-auto border-t border-line pt-2.5 text-xs text-muted">
          <time dateTime={post.publishedOn}>{post.dateLabel}</time>
          <span aria-hidden="true"> · </span>
          <span className="whitespace-nowrap">{post.readingMinutes} min read</span>
        </p>
      </article>
    </Link>
  );
}
