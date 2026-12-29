// PURPOSE: Render the editable title and body fields for a post draft.
// INPUTS/OUTPUTS: Optional draft content becomes labeled fields submitted as title and body.
// DEPENDS ON: The shared TextField and admin form styles.
// USED BY: The new-post page and draft detail.
// NOTES: Labels stay separate from populated text. The server action also validates the field limits.
import { TextField } from "@/components/ui/core/text";

export function DraftFields({ title = "", body = "" }: { title?: string; body?: string }) {
  return (
    <>
      <div className="admin-field">
        <label htmlFor="draft-title">Title</label>
        <TextField id="draft-title" name="title" required maxLength={160} defaultValue={title} />
      </div>
      <div className="admin-field">
        <label htmlFor="draft-body">Body</label>
        <TextField multiline id="draft-body" name="body" required rows={10} maxLength={20000} defaultValue={body} />
      </div>
    </>
  );
}
