// PURPOSE: Filters the News and guides library and displays its resource cards.
// INPUTS/OUTPUTS: Accepts article previews and renders a labeled category group and results.
// DEPENDS ON: React state, core FilterGroup, and PostCard.
// USED BY: The Blog index.
// NOTES: Updates and guides share one responsive grid. The selected category keeps the glass filter style.

"use client";

import { useState } from "react";
import { FilterGroup } from "@/components/ui/core/filter-group";
import { PostCard } from "./post-card";
import type { BlogPostPreview } from "./posts";

export function ArticleList({ posts }: { posts: BlogPostPreview[] }) {
  const [category, setCategory] = useState("all");
  const categories = [...new Set(posts.map(post => post.category))].sort();
  const visiblePosts = category === "all" ? posts : posts.filter(post => post.category === category);

  return (
    <section aria-labelledby="latest-articles">
      <div className="mb-5 md:flex md:items-center md:justify-between md:gap-4 [&_.filters]:mt-3 md:[&_.filters]:mt-0">
        <h2 id="latest-articles">Latest articles</h2>
        <FilterGroup
          label="Article category"
          variant="glass"
          value={category}
          onValueChange={setCategory}
          options={[
            { value: "all", label: "All" },
            ...categories.map(label => ({ value: label, label })),
          ]}
        />
      </div>
      <p role="status" className="sr-only">{visiblePosts.length} {visiblePosts.length === 1 ? "article" : "articles"}</p>
      <ul className="grid list-none gap-3 p-0 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {visiblePosts.map(post => (
          <li key={post.slug}>
            <PostCard post={post} />
          </li>
        ))}
      </ul>
    </section>
  );
}
