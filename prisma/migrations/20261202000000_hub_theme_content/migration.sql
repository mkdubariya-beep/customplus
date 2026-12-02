-- PURPOSE: Add stable blog URLs and account-specific firm saves while preserving existing data.
-- INPUTS/OUTPUTS: Existing Post rows gain a slug; PostgreSQL adds article metadata and a SavedFirm table.
-- DEPENDS ON: The initial customplus migration and PostgreSQL.
-- USED BY: Prisma migrate deploy in Docker.
-- NOTES: Existing slugs derive from the complete encoded post ID to avoid collisions or unsafe URL characters.
BEGIN;

ALTER TABLE "Post" ADD COLUMN "slug" TEXT;
ALTER TABLE "Post" ADD COLUMN "article" JSONB;

UPDATE "Post"
SET "slug" = 'post-' || encode(convert_to("id", 'UTF8'), 'hex');

ALTER TABLE "Post" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "Post_slug_key" ON "Post"("slug");

CREATE TABLE "SavedFirm" (
    "userId" TEXT NOT NULL,
    "firmSlug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SavedFirm_pkey" PRIMARY KEY ("userId", "firmSlug"),
    CONSTRAINT "SavedFirm_userId_fkey" FOREIGN KEY ("userId")
        REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

COMMIT;
