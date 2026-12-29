// PURPOSE: Show the standalone form for writing a new post draft.
// INPUTS/OUTPUTS: An authorized author enters a title and body and submits them to saveDraft.
// DEPENDS ON: The draft permission guard, shared form controls, and the editorial save action.
// USED BY: The New post link on the Editorial page.
// NOTES: Saving creates a draft and opens its staff detail page.
import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/core/button";
import { Card } from "@/components/ui/core/card";
import { requireAdminPermission } from "@/lib/access";
import { saveDraft } from "../actions";
import { DraftFields } from "../draft-fields";

export const metadata = { title: "New post" };

export default async function NewPost() {
  await requireAdminPermission("post:draft");

  return (
    <>
      <header className="admin-heading">
        <h1>New post</h1>
        <Button href="/admin/editorial" variant="text" arrow={false}>Back to Editorial</Button>
      </header>
      <Card className="admin-editorial-form">
        <ActionForm action={saveDraft}>
          <DraftFields />
          <Button type="submit">Save draft</Button>
        </ActionForm>
      </Card>
    </>
  );
}
