// PURPOSE: Open a draft for review, editing by its author, or publication by staff with permission.
// INPUTS/OUTPUTS: A draft ID and verified staff user produce a private detail page or a 404.
// DEPENDS ON: Prisma, the permission guards, shared Card and editor fields, and the editorial actions.
// USED BY: Draft titles in Admin Overview and Editorial and the new-post save redirect.
// NOTES: Publishers can read other authors' drafts. Version fields guard both edits and publication.
import { notFound, redirect } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Alert } from "@/components/ui/core/alert";
import { Button } from "@/components/ui/core/button";
import { Card } from "@/components/ui/core/card";
import { Tag } from "@/components/ui/core/tag";
import { requireAdminArea } from "@/lib/access";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { publishDraft, saveDraft } from "../actions";
import { DraftFields } from "../draft-fields";

export const metadata = { title: "Editorial draft" };

export default async function DraftPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const user = await requireAdminArea();
  const write = can(user.role, "post:draft");
  const publish = can(user.role, "post:publish");
  if (!write && !publish) redirect("/admin?denied=1");

  const { id } = await params;
  const draft = await db().post.findFirst({
    where: { id, publishedAt: null, ...(!publish && { authorId: user.id }) },
    select: { id: true, title: true, body: true, updatedAt: true, authorId: true, author: { select: { name: true } } },
  });
  if (!draft) notFound();
  const { saved } = await searchParams;
  const canEdit = write && draft.authorId === user.id;
  const version = draft.updatedAt.toISOString();

  return (
    <>
      <header className="admin-heading">
        <h1 className="wrap-anywhere">{draft.title}</h1>
        <Button href="/admin/editorial" variant="text" arrow={false}>Back to Editorial</Button>
      </header>
      {saved === "1" && <Alert className="admin-notice" tone="success">Draft saved.</Alert>}
      <Card className="admin-editorial-form">
        <div className="admin-card-heading">
          <p className="text-muted">{draft.author.name}</p>
          <Tag>Draft</Tag>
        </div>
        {canEdit ? (
          <ActionForm action={saveDraft}>
            <input type="hidden" name="id" value={draft.id} />
            <input type="hidden" name="version" value={version} />
            <DraftFields title={draft.title} body={draft.body} />
            <Button type="submit" variant="outline">Save changes</Button>
          </ActionForm>
        ) : <p className="admin-draft-body">{draft.body}</p>}
        {publish && (
          <ActionForm action={publishDraft} className="mt-4">
            <input type="hidden" name="id" value={draft.id} />
            <input type="hidden" name="version" value={version} />
            <Button type="submit">Publish</Button>
          </ActionForm>
        )}
      </Card>
    </>
  );
}
