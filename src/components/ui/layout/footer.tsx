// PURPOSE: Renders the shared customplus footer and its site links.
// INPUTS/OUTPUTS: Exports SiteFooter. Renders site links, the member account, the sitemap, and the social pill.
// DEPENDS ON: Next.js Link, SocialLinks, styles/tw.ts, and the page-container utility.
// USED BY: PublicFrame.
// NOTES: The social pill is centered on narrow screens and sits beside the brand on wider screens.

import { tw } from "@/styles/tw";
import Link from "next/link";
import { SocialLinks } from "./social-links";

export function SiteFooter() {
  return (
    <footer id="footer" className={tw(styles.footer, "page-container")}>
      <div className={tw(styles.top)}>
        <div>
          <Link className={tw(styles.brand, styles.brandLink)} href="/">
            <span>customplus</span>
          </Link>
          <p className="text-muted">Prop firm offers, comparisons, and news.</p>
        </div>
        <SocialLinks label="Footer social media" className="justify-self-center md:justify-self-end" />
      </div>
      <div className={tw(styles.bottom)}>
        <p>© 2026 customplus</p>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-start gap-x-4 gap-y-2">
          <Link href="/offers" className="font-medium hover:text-cream">Offers</Link>
          <Link href="/compare" className="font-medium hover:text-cream">Compare</Link>
          <Link href="/blog" className="font-medium hover:text-cream">News &amp; guides</Link>
          <Link href="/account" className="font-medium hover:text-cream">Member account</Link>
          <Link href="/about" className="font-medium hover:text-cream">About</Link>
          <Link href="/sitemap" className="font-medium hover:text-cream">Sitemap</Link>
          <Link href="/components" className="font-medium hover:text-accent">Typography &amp; components</Link>
        </nav>
      </div>
    </footer>
  );
}

const styles = {
  footer: [
    "site-footer",
    String.raw`pt-2.5 pb-6`,
  ].join(" "),
  top: [
    "footer-top",
    String.raw`grid gap-4 pt-[15px] pb-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center [@media(width<=767px)]:[&_>_div:first-child]:flex`,
    String.raw`[@media(width<=767px)]:[&_>_div:first-child]:items-center [@media(width<=767px)]:[&_>_div:first-child]:justify-between [@media(width<=767px)]:[&_>_div:first-child]:gap-3`,
    String.raw`[@media(width<=767px)]:[&_>_div:first-child_p]:text-right [&_p]:text-[length:var(--text-small)] [&_p]:leading-[var(--line-body)]`,
  ].join(" "),
  brand: [
    "brand",
    String.raw`inline-flex items-center shrink-0 font-sans font-semibold leading-[1.25] tracking-[-0.04em] text-[length:24px]`,
    String.raw`gap-[7px]`,
  ].join(" "),
  brandLink: [
    "footer-brand",
    String.raw`[@media(width<=767px)]:mt-0 [@media(width<=767px)]:mx-0 text-[length:24px] mb-3`,
  ].join(" "),
  bottom: [
    "footer-bottom",
    String.raw`[border-top-width:1px] [border-top-style:solid] [border-top-color:var(--color-line)] pt-5 flex justify-between`,
    String.raw`text-muted text-[length:var(--text-small)] leading-[var(--line-small)] [@media(width>767px)]:gap-5`,
    String.raw`[@media(width<=767px)]:flex-wrap [@media(width<=767px)]:gap-3 [&_a]:text-accent`,
  ].join(" "),
} as const;
