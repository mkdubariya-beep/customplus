// PURPOSE: Lists the customplus pages that visitors can browse.
// INPUTS/OUTPUTS: Exports page metadata and renders grouped links to site pages, firm profiles, and articles.
// DEPENDS ON: Next.js Link, published Prisma posts, the program catalog, and the profile route definitions.
// USED BY: The footer's Sitemap link and direct visits to /sitemap.
// NOTES: Firm and article URLs are drawn from the same data used by their route pages.

import type { Metadata } from "next";
import Link from "next/link";
import { listPublishedPostPreviews } from "../blog/posts";
import { firmSections } from "../prop-firms/[slug]/profile";
import { programs } from "../prop-firms/programs";

const description = "Find prop firm profiles, challenge offers, guides, and account pages on customplus.";

export const metadata: Metadata = {
  title: "Sitemap",
  description,
  alternates: { canonical: "/sitemap" },
};

const groups = [
  {
    id: "explore",
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "Prop firm directory", href: "/prop-firms" },
      { label: "Compare firms", href: "/compare" },
      { label: "Challenge offers", href: "/offers" },
      { label: "News & guides", href: "/blog" },
    ],
  },
  {
    id: "account",
    title: "Account",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Sign up", href: "/signup" },
      { label: "Member account", href: "/account" },
      { label: "Profile", href: "/account/profile" },
      { label: "Saved firms", href: "/account/saved-firms" },
      { label: "Settings", href: "/account/settings" },
    ],
  },
  {
    id: "customplus",
    title: "customplus",
    links: [
      { label: "About", href: "/about" },
      { label: "Typography & components", href: "/components" },
    ],
  },
] as const;

const listClass = "mt-2 list-none p-0";
const linkClass = "block w-fit rounded-ui py-1.5 text-muted hover:text-accent";

export default async function SitemapPage() {
  const posts = await listPublishedPostPreviews();
  return (
    <div className="page-container py-6 sm:py-10">
      <div className="mx-auto max-w-[76rem]">
        <header className="space-y-2">
          <h1 className="text-[length:var(--text-display)] leading-tight">Sitemap</h1>
          <p className="max-w-xl text-muted">{description}</p>
        </header>

        <nav aria-label="Sitemap pages" className="mt-6 space-y-7 sm:mt-8 sm:space-y-9">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map(({ id, title, links }) => (
              <section key={id} aria-labelledby={"sitemap-" + id} className="min-w-0 border-t border-line pt-4">
                <h2 id={"sitemap-" + id}>{title}</h2>
                <ul className={listClass}>
                  {links.map(({ href, label }) => (
                    <li key={href}><Link href={href} className={linkClass}>{label}</Link></li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <section aria-labelledby="sitemap-firms" className="border-t border-line pt-4">
            <h2 id="sitemap-firms">Firm profiles</h2>
            <ul className="mt-4 grid list-none gap-x-6 gap-y-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {programs.map(({ slug, firm }) => {
                const profile = `/prop-firms/${slug}`;
                return (
                  <li key={slug} className="min-w-0">
                    <h3><Link href={profile} className="rounded-ui hover:text-accent">{firm}</Link></h3>
                    <ul className={listClass}>
                      {firmSections.filter(({ segment }) => segment !== null).map(({ segment, label }) => (
                        <li key={segment}>
                          <Link href={`${profile}/${segment}`} aria-label={firm + " " + label.toLowerCase()} className={linkClass}>
                            {label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </section>

          {posts.length > 0 && (
            <section aria-labelledby="sitemap-articles" className="border-t border-line pt-4">
              <h2 id="sitemap-articles">Articles and guides</h2>
              <ul className={listClass + " grid gap-x-6 sm:grid-cols-2"}>
                {posts.map(post => (
                  <li key={post.slug}>
                    <Link href={`/blog/${post.slug}`} className={linkClass}>{post.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </nav>
      </div>
    </div>
  );
}
