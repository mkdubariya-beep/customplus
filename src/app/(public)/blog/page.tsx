// PURPOSE: Defines the customplus News and guides index.
// INPUTS/OUTPUTS: Exports page metadata and renders the filterable collection of published posts.
// DEPENDS ON: The public Prisma post reader, ArticleList, and React request caching.
// USED BY: Next.js at /blog and the site's News entry links.
// NOTES: Updates and guides share one resource grid. The latest available cover supplies the social preview.

import type { Metadata } from "next";
import { cache } from "react";
import { ArticleList } from "./article-list";
import { listPublishedPostPreviews } from "./posts";

const description = "customplus updates and practical guides to prop firms, challenge costs, and trading rules.";
const getPosts = cache(() => listPublishedPostPreviews());

export async function generateMetadata(): Promise<Metadata> {
  const posts = await getPosts();
  const cover = posts.find(post => post.cover)?.cover;
  return {
    title: "News & guides",
    description,
    alternates: { canonical: "/blog" },
    openGraph: {
      title: "customplus News & guides",
      description,
      url: "/blog",
      images: [{ url: cover?.src ?? "/images/blog/compare-programs.jpg", alt: cover?.alt }],
    },
  };
}

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <div className="page-container space-y-6 py-6 sm:space-y-10 sm:py-10">
      <header className="space-y-2">
        <h1 className="text-[length:var(--text-display)] leading-tight">News &amp; guides</h1>
        <p className="max-w-xl text-muted sm:text-[length:1rem] sm:leading-6">{description}</p>
      </header>
      {posts.length ? <ArticleList posts={posts} /> : <p className="text-muted">No published posts yet.</p>}
    </div>
  );
}
