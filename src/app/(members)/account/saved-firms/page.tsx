// PURPOSE: Display the member's full saved-firm shortlist.
// INPUTS/OUTPUTS: The route supplies metadata and renders a session-guarded list.
// DEPENDS ON: Next.js App Router and the account SavedFirms component.
// USED BY: The member navigation and the Favorite Firms site action.
// NOTES: The same database shortlist appears in the member overview.
import type { Metadata } from "next";
import { SavedFirms } from "../saved-firms";

export const metadata: Metadata = {
  title: "Saved firms",
  description: "Manage the prop firm profiles saved to your account.",
};

export default function SavedFirmsPage() {
  return <SavedFirms standalone />;
}
