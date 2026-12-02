// PURPOSE: Reads published editorial content and maps it to the public theme's article views.
// INPUTS/OUTPUTS: Published Post rows become article previews and structured or plain text detail.
// DEPENDS ON: The Prisma Post model, React request caching, and the theme's local cover assets.
// USED BY: The homepage, blog index and detail routes, and sitemap.
// NOTES: Older posts retain their complete text. Optional article metadata is validated before rendering.

import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";

type Cover = { src: string; alt: string };
type Reference = { label: string; href: string };
type ArticleSection = { id: string; title: string; paragraphs: string[]; checklist: string[] };

export type BlogPostPreview = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  publishedOn: string;
  dateLabel: string;
  readingMinutes: number;
  cover?: Cover;
};

const publicFields = { slug: true, title: true, body: true, article: true, publishedAt: true } as const;
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function textList(value: unknown) {
  return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string" && Boolean(entry.trim())) : [];
}

function isPublicUrl(value: unknown): value is string {
  if (typeof value !== "string" || /[\u0000-\u0020\\]/.test(value)) return false;
  if (/^\/(?!\/)/.test(value)) return true;
  const url = URL.parse(value);
  return url?.protocol === "https:" || url?.protocol === "http:";
}

function readArticle(value: unknown) {
  const article = isRecord(value) ? value : {};
  const { category, summary, cover, introduction } = article;
  const sections: ArticleSection[] = [];
  for (const section of Array.isArray(article.sections) ? article.sections : []) {
    if (!isRecord(section) || typeof section.id !== "string" || typeof section.title !== "string") continue;
    const paragraphs = textList(section.paragraphs);
    const checklist = textList(section.checklist);
    if (paragraphs.length || checklist.length) sections.push({ id: section.id, title: section.title, paragraphs, checklist });
  }
  const references: Reference[] = [];
  for (const reference of Array.isArray(article.references) ? article.references : []) {
    if (!isRecord(reference) || typeof reference.label !== "string" || !isPublicUrl(reference.href)) continue;
    references.push({ label: reference.label, href: reference.href });
  }

  return {
    category: typeof category === "string" && category.trim() ? category.trim() : "Editorial",
    summary: typeof summary === "string" ? summary.trim() : "",
    cover: isRecord(cover) && isPublicUrl(cover.src) && typeof cover.alt === "string"
      ? { src: cover.src, alt: cover.alt } : undefined,
    introduction: typeof introduction === "string" ? introduction : "",
    sections,
    references,
  };
}

function asArticle(post: { slug: string; title: string; body: string; article: unknown; publishedAt: Date | null }) {
  if (!post.publishedAt) return null;
  const { category, summary, cover, introduction, sections, references } = readArticle(post.article);
  const plainBody = !introduction.trim() && sections.length === 0 ? post.body : "";
  const text = plainBody || [
    introduction,
    ...sections.flatMap(section => [section.title, ...section.paragraphs, ...section.checklist]),
  ].join(" ");
  const excerpt = text.trim().replace(/\s+/g, " ");
  const preview: BlogPostPreview = {
    slug: post.slug,
    title: post.title,
    category,
    summary: summary || (excerpt.length > 160 ? `${excerpt.slice(0, 157).trimEnd()}…` : excerpt),
    publishedOn: post.publishedAt.toISOString(),
    dateLabel: dateFormat.format(post.publishedAt),
    readingMinutes: Math.max(1, Math.ceil(excerpt.split(" ").length / 200)),
    cover,
  };

  return { preview, introduction, sections, references, plainBody };
}

export async function listPublishedPostPreviews(options?: { excludeSlug?: string; limit?: number }) {
  const posts = await db().post.findMany({
    where: { publishedAt: { not: null }, slug: options?.excludeSlug ? { not: options.excludeSlug } : undefined },
    select: publicFields,
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: options?.limit,
  });
  return posts.flatMap(post => {
    const article = asArticle(post);
    return article ? [article.preview] : [];
  });
}

export const findPublishedPost = cache(async (slug: string) => {
  const post = await db().post.findUnique({ where: { slug, publishedAt: { not: null } }, select: publicFields });
  return post ? asArticle(post) : null;
});
