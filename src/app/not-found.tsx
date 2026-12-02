// PURPOSE: Shows the themed 404 for paths outside the configured route groups.
// INPUTS/OUTPUTS: Renders public not-found content inside one site frame.
// DEPENDS ON: PublicFrame and the shared public not-found content.
// USED BY: Next.js for unmatched URLs.
// NOTES: Public routes handle missing records within their existing frame.

import { PublicFrame } from "@/components/ui/layout/public-frame";
import NotFoundContent from "./(public)/not-found";

export default function NotFound() {
  return <PublicFrame><NotFoundContent /></PublicFrame>;
}
