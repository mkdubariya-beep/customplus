// PURPOSE: Renders the site's custom 404 content.
// INPUTS/OUTPUTS: Exports NotFound. Returns the 404 message and a link to Home.
// DEPENDS ON: core/button.tsx, styles/tw.ts, and the page-container utility.
// USED BY: Next.js for missing public records, and the top-level not-found route for unmatched URLs.
// NOTES: The route layout or global 404 supplies the site frame.

import { tw } from "@/styles/tw";
import { Button } from "@/components/ui/core/button";
export default function NotFound() {
  return (
    <section className={tw(styles.page, "page-container")}>
      <div>
        <div className={tw(styles.number)} aria-hidden="true">
          404
        </div>
        <h1>Room for a new direction.</h1>
        <p>
          This page seems to have wandered. There are still plenty of good
          places to explore.
        </p>
        <div className={tw(styles.actions)}>
          <Button href="/">Back to customplus</Button>
        </div>
      </div>
    </section>
  );
}

const styles = {
  page: [
    "error-page",
    String.raw`min-h-[70vh] grid [place-items:center] text-center py-12 [&_h1]:mt-6 [&_h1]:mb-5`,
    String.raw`[&_h1]:text-[length:var(--text-h1)] [&_h1]:mx-0 [&_p]:text-[length:var(--text-body)] [&_p]:text-muted`,
    String.raw`[&_p]:max-w-[440px] [&_p]:m-auto`,
  ].join(" "),
  number: [
    "error-number",
    String.raw`[.error-page_&]:not-italic [.error-page_&]:font-medium [.error-page_&]:text-[length:clamp(64px,_10vw,_96px)]`,
    String.raw`[.error-page_&]:leading-[1.3] [.error-page_&]:font-sans [.error-page_&]:tracking-[-0.07em]`,
    String.raw`[.error-page_&]:text-accent`,
  ].join(" "),
  actions: [
    "error-actions",
    String.raw`flex justify-center mt-6 gap-[15px] [@media(width<=639px)]:flex-col [@media(width<=639px)]:items-center`,
  ].join(" "),
} as const;
