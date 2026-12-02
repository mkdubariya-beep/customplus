// PURPOSE: Renders a published customplus article and its social metadata.
// INPUTS/OUTPUTS: A slug resolves to the corresponding published article or a 404.
// DEPENDS ON: The public Prisma post reader, Next.js Image, PostCard, Breadcrumbs, and SectionIndex.
// USED BY: Next.js at /blog/[slug] and the News and guides article links.
// NOTES: Structured articles retain their section navigation. Earlier posts show the full plain text body.

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/core/breadcrumbs";
import { SectionIndex } from "@/components/ui/core/section-index";
import { PostCard } from "../post-card";
import { findPublishedPost, listPublishedPostPreviews } from "../posts";

type ArticleProps = { params: Promise<{ slug: string }> };

async function articleForSlug(slug: string) {
  const article = await findPublishedPost(slug);
  if (!article) notFound();
  return article;
}

export async function generateMetadata({ params }: ArticleProps): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await articleForSlug(slug);
  const url = `/blog/${slug}`;

  return {
    title: preview.title,
    description: preview.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: preview.title,
      description: preview.summary,
      publishedTime: preview.publishedOn,
      url,
      images: preview.cover ? [{ url: preview.cover.src, alt: preview.cover.alt }] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: ArticleProps) {
  const { slug } = await params;
  const { preview, introduction, sections, references, plainBody } = await articleForSlug(slug);
  const sectionLinks = sections.map(({ id, title }) => ({ id, label: title }));
  const related = await listPublishedPostPreviews({ excludeSlug: slug, limit: 3 });

  return (
    <div className="page-container pb-10">
      <Breadcrumbs items={[{ label: "News & guides", href: "/blog" }, { label: preview.title }]} />
      <article className="mx-auto mt-5 grid max-w-6xl grid-cols-1 sm:mt-7 lg:grid-cols-[minmax(10.5rem,1fr)_minmax(0,var(--container-2xl))_minmax(10.5rem,1fr)] lg:gap-x-6 xl:gap-x-8">
        <header className="mx-auto grid w-full min-w-0 max-w-2xl gap-5 text-left sm:gap-7 lg:col-start-2">
          <div className="space-y-3.5">
            <p className="text-sm font-medium text-accent">{preview.category}</p>
            <h1 className="text-balance text-[length:var(--text-display)] leading-tight">{preview.title}</h1>
            {!plainBody && preview.summary && <p className="max-w-[52ch] text-[length:1rem] leading-6 text-muted">{preview.summary}</p>}
            <p className="text-xs text-muted">
              <time dateTime={preview.publishedOn}>{preview.dateLabel}</time>
              <span aria-hidden="true"> · </span>
              {preview.readingMinutes} min read
            </p>
          </div>
          {preview.cover && (
            <div className="relative aspect-[2/1] w-full overflow-hidden rounded-ui bg-surface md:aspect-[7/3]">
              <Image
                src={preview.cover.src}
                alt={preview.cover.alt}
                fill
                sizes="(min-width: 704px) 672px, calc(100vw - 32px)"
                loading="eager"
                unoptimized={!preview.cover.src.startsWith("/")}
                className="object-cover"
              />
            </div>
          )}
        </header>

        <div className="mt-6 grid grid-cols-1 items-start gap-y-7 lg:col-span-full lg:mt-10 lg:grid-cols-subgrid">
          {introduction && <p className="mx-auto w-full max-w-2xl text-[length:1rem] leading-7 lg:col-start-2 lg:row-start-1">{introduction}</p>}
          {sectionLinks.length > 0 && (
            <SectionIndex
              sections={sectionLinks}
              className={"hidden lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:block " +
                "[&_a[aria-current=location]]:rounded-e-ui [&_a[aria-current=location]]:bg-linear-to-r " +
                "[&_a[aria-current=location]]:from-accent/10 [&_a[aria-current=location]]:to-white/[0.025] " +
                "[&_a[aria-current=location]]:inset-shadow-[0_1px_0_#ffffff0a]"}
            />
          )}

          <div className="mx-auto w-full min-w-0 max-w-2xl space-y-8 text-[length:1rem] leading-7 lg:col-start-2 lg:row-start-2">
            {plainBody && <p className="whitespace-pre-wrap wrap-anywhere">{plainBody}</p>}
            {sections.map(section => (
              <section key={section.id} className="space-y-3">
                <h2 id={section.id} tabIndex={-1}>{section.title}</h2>
                {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                {section.checklist.length > 0 && (
                  <ul className="list-disc space-y-1 pl-5 marker:text-accent">
                    {section.checklist.map(item => <li key={item}>{item}</li>)}
                  </ul>
                )}
              </section>
            ))}
            {references.length > 0 && (
              <section aria-labelledby="program-references" className="glass-surface space-y-2 rounded-ui p-4 [--glass-sheen:3%] [--glass-blur:6px] sm:p-5">
                <h2 id="program-references">Official program references</h2>
                <ul className="space-y-1">
                  {references.map(reference => (
                    <li key={reference.href}>
                      <a href={reference.href} className="rounded-ui text-accent hover:text-cream">{reference.label}</a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-articles" className="mt-10 border-t border-line pt-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 id="related-articles">Related articles</h2>
            <Link href="/blog" className="rounded-ui font-medium text-accent hover:text-cream">All articles</Link>
          </div>
          <ul className="grid list-none gap-[var(--layout-gap)] sm:grid-cols-2 lg:grid-cols-3">
            {related.map(post => <li key={post.slug}><PostCard post={post} /></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}
