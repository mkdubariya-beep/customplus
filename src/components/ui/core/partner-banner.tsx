// PURPOSE: Displays the project's static partner banner copy.
// INPUTS/OUTPUTS: Exports PartnerBanner. Accepts no props and renders a section.
// DEPENDS ON: styles/tw.ts and the global theme tokens.
// USED BY: layout/component-guide.tsx.
// NOTES: The component is a guide specimen with no submission flow.

import { tw } from "@/styles/tw";

export function PartnerBanner() {
  return (
    <section className={tw(styles.banner)}>
      <div>
        <h2>
          Let’s make
          <br />
          <em>something matter.</em>
        </h2>
      </div>
      <div className={tw(styles.aside)}>
        <p>
          A new idea. An unexpected connection.
          <br />
          There’s always room at the table.
        </p>
      </div>
    </section>
  );
}

const styles = {
  banner: [
    "partner-banner",
    String.raw`grid items-center [background:var(--gradient-accent)] text-ink p-[var(--panel-padding)] mx-0 my-[var(--section-gap)]`,
    String.raw`rounded-ui gap-6 [@media(width>767px)]:[grid-template-columns:1.5fr_1fr]`,
    String.raw`[@media(width<=767px)]:[grid-template-columns:1fr] [&_h2]:text-[length:var(--text-h2)] [&_h2]:leading-[1.33]`,
  ].join(" "),
  aside: [
    "banner-aside",
    String.raw`[@media(width>767px)]:[justify-self:end] [@media(width<=767px)]:[justify-self:stretch]`,
    String.raw`[@media(width<=767px)]:relative [&_p]:text-[length:var(--text-small)] [&_p]:leading-[1.7]`,
    String.raw`[@media(width>767px)]:[&_p]:mb-5 [@media(width<=767px)]:[&_p]:mb-4.5`,
  ].join(" "),
} as const;
