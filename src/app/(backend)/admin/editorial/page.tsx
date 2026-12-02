// PURPOSE: Display the draft editor and permitted review queue for staff.
// INPUTS/OUTPUTS: A verified staff user and visible drafts produce the editorial workspace.
// DEPENDS ON: Prisma, the permission guards, Hub Theme controls and the post Server Actions.
// USED BY: Staff with editorial permissions at /admin/editorial.
// NOTES: Form version values protect drafts from concurrent edits and publication.
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Alert } from "@/components/ui/core/alert";
import { Button } from "@/components/ui/core/button";
import { TextField } from "@/components/ui/core/text";
import { requireAdminArea } from "@/lib/access";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { publishDraft, saveDraft } from "./actions";

export const metadata = { title: "Editorial" };

function DraftFields({ prefix, title = "", body = "" }: { prefix: string; title?: string; body?: string }) {
  return (
    <>
      <label className="admin-field" htmlFor={`${prefix}-title`}>
        Title
        <TextField id={`${prefix}-title`} name="title" required maxLength={160} defaultValue={title} />
      </label>
      <label className="admin-field" htmlFor={`${prefix}-body`}>
        Body
        <TextField multiline id={`${prefix}-body`} name="body" required rows={5} maxLength={20000} defaultValue={body} />
      </label>
    </>
  );
}

export default async function Editorial({ searchParams }: { searchParams: Promise<{ published?: string }> }) {
  const user = await requireAdminArea();
  const write = can(user.role, "post:draft");
  const publish = can(user.role, "post:publish");
  if (!write && !publish) redirect("/admin?denied=1");
  const drafts = await db().post.findMany({
    where: { publishedAt: null, ...(publish ? {} : { authorId: user.id }) },
    select: { id: true, title: true, body: true, authorId: true, updatedAt: true, author: { select: { name: true } } },
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });
  const { published } = await searchParams;
  return (
    <>
      <header className="admin-heading"><h1>Editorial</h1></header>
      {publish && published === "1" && <Alert className="admin-notice" tone="success">Post published to the blog.</Alert>}
      <div className="admin-editorial-grid">
        {write && <section className="admin-card glass-surface rounded-ui" id="new-draft">
          <h2>New draft</h2>
          <ActionForm action={saveDraft}>
            <DraftFields prefix="new-draft" />
            <Button type="submit">Save draft</Button>
          </ActionForm>
        </section>}
        <section className="admin-card glass-surface rounded-ui" id="drafts">
          <h2>{publish ? "Drafts for review" : "Your drafts"}</h2>
          {drafts.length === 0 && <p className="text-muted">No drafts waiting.</p>}
          {drafts.map((draft) => (
            <article className="draft" id={`draft-${draft.id}`} key={draft.id}>
              <h3>{draft.title}</h3>
              <small>{draft.author.name}</small>
              <p className="admin-draft-body">{draft.body}</p>
              {write && draft.authorId === user.id && <details><summary>Edit draft</summary>
                <ActionForm action={saveDraft}>
                  <input type="hidden" name="id" value={draft.id} />
                  <input type="hidden" name="version" value={draft.updatedAt.toISOString()} />
                  <DraftFields prefix={draft.id} title={draft.title} body={draft.body} />
                  <Button type="submit" variant="outline">Save changes</Button>
                </ActionForm>
              </details>}
              {publish && <ActionForm action={publishDraft}>
                <input type="hidden" name="id" value={draft.id} />
                <input type="hidden" name="version" value={draft.updatedAt.toISOString()} />
                <Button type="submit">Publish</Button>
              </ActionForm>}
            </article>
          ))}
        </section>
      </div>
    </>
  );
}
