// PURPOSE: Save an author's draft or publish a reviewed draft from the admin workspace.
// INPUTS/OUTPUTS: Valid fields create a draft and open it, or update or publish an existing draft.
// DEPENDS ON: The admin guards, Prisma, Node crypto, Next.js revalidation and the draft's edit timestamp.
// USED BY: The new-post and draft detail forms under /admin/editorial.
// NOTES: Slugs are assigned once. Ownership, draft status and version are checked inside the write.
"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormResult } from "@/components/action-form";
import { requireAdminPermission } from "@/lib/access";
import { db } from "@/lib/db";
import { field } from "@/lib/form-data";

function draftVersion(form: FormData) {
  const version = new Date(field(form, "version"));
  return Number.isNaN(version.getTime()) ? null : version;
}

function newPostSlug(title: string) {
  const stem = title.normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 72).replace(/-$/, "");
  return `${stem || "post"}-${randomUUID()}`;
}

export async function saveDraft(_previous: FormResult, form: FormData): Promise<FormResult> {
  const user = await requireAdminPermission("post:draft");
  const title = field(form, "title");
  const body = field(form, "body");
  if (!title || title.length > 160 || !body || body.length > 20000) {
    return { error: "Enter a title of 1–160 characters and a body of 1–20,000 characters." };
  }

  const id = field(form, "id");
  let createdId: string | undefined;
  if (id) {
    const updatedAt = draftVersion(form);
    if (!updatedAt) return { error: "Reload the editorial workspace to get the current draft." };
    const result = await db().post.updateMany({
      where: { id, authorId: user.id, publishedAt: null, updatedAt },
      data: { title, body },
    });
    if (!result.count) return { error: "This draft changed or is no longer editable. Reload the editorial workspace." };
  } else {
    const draft = await db().post.create({
      data: { authorId: user.id, slug: newPostSlug(title), title, body },
      select: { id: true },
    });
    createdId = draft.id;
  }
  revalidatePath("/admin/editorial");
  revalidatePath("/admin");
  if (createdId) redirect(`/admin/editorial/${createdId}?saved=1`);
  revalidatePath(`/admin/editorial/${id}`);
  return { success: "Draft saved." };
}

export async function publishDraft(_previous: FormResult, form: FormData): Promise<FormResult> {
  await requireAdminPermission("post:publish");
  const updatedAt = draftVersion(form);
  if (!updatedAt) return { error: "Reload the editorial workspace to review the current draft." };
  const [published] = await db().post.updateManyAndReturn({
    where: { id: field(form, "id"), publishedAt: null, updatedAt },
    data: { publishedAt: new Date() },
    select: { id: true, slug: true },
  });
  if (!published) return { error: "This draft changed or was already published. Reload to review it." };
  revalidatePath("/admin/editorial");
  revalidatePath(`/admin/editorial/${published.id}`);
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath(`/blog/${published.slug}`);
  redirect("/admin/editorial?published=1");
}
