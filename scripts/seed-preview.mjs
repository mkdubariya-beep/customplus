// PURPOSE: Add bundled guides as published articles to an explicitly selected preview database.
// INPUTS/OUTPUTS: The bundled guide catalog produces idempotent Post rows with structured article content.
// DEPENDS ON: pg, the theme guide module and the migrated schema.
// USED BY: The operator of the separate review stack.
// NOTES: Requires a preview opt-in. A conflicting slug preserves the existing article.
import pg from "pg";
import { blogPosts } from "../src/app/(public)/blog/starter-guides.ts";

if (process.env.CUSTOMPLUS_PREVIEW_SEED !== "1" || !process.env.DATABASE_URL) {
  throw new Error("Select the isolated preview and set CUSTOMPLUS_PREVIEW_SEED=1.");
}

const authorId = "customplus-preview-guides";
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("BEGIN");
  await client.query(
    'INSERT INTO "User" ("id", "name", "email", "createdAt", "updatedAt") VALUES ($1, $2, $3, now(), now()) ON CONFLICT ("id") DO NOTHING',
    [authorId, "customplus", "bundled-guides@preview.customplus.test"],
  );
  let inserted = 0;
  for (const { preview, introduction, sections, references } of blogPosts) {
    const article = { category: preview.category, summary: preview.summary, cover: preview.cover, introduction, sections, references };
    const body = [introduction, ...sections.flatMap(section => [section.title, ...section.paragraphs])].join("\n\n");
    const result = await client.query(
      'INSERT INTO "Post" ("id", "slug", "title", "body", "article", "authorId", "createdAt", "updatedAt", "publishedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $7) ON CONFLICT ("slug") DO NOTHING',
      ["theme-" + preview.slug, preview.slug, preview.title, body, JSON.stringify(article), authorId, new Date(preview.publishedOn)],
    );
    inserted += result.rowCount;
  }
  await client.query("COMMIT");
  console.log(`Added ${inserted} of ${blogPosts.length} bundled preview guides.`);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
