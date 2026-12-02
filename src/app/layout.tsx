// PURPOSE: Defines the site document, theme fonts, and default customplus metadata.
// INPUTS/OUTPUTS: A route layout renders inside the shared HTML document.
// DEPENDS ON: Next.js Metadata, self-hosted DM Sans, and globals.css.
// USED BY: Next.js for the public, member, auth, and admin layouts.
// NOTES: Route groups supply their own chrome and main landmark. Sessions and posts resolve at request time.

import type { Metadata } from "next";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/500-italic.css";
import "@fontsource/dm-sans/600.css";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.BETTER_AUTH_URL || "http://localhost:3100";
const title = "customplus — Prop firm offers, comparisons, and news";
const description = "Browse challenge offers and discount codes, compare prop firm programs, and read trading news and guides.";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s — customplus" },
  description,
  icons: { icon: "/icon.svg" },
  openGraph: { title, description, images: [{ url: "/images/blog/compare-programs.jpg" }] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="has-[[data-mobile-menu-open]]:overflow-hidden has-[[data-mobile-menu-open]]:[scrollbar-gutter:stable]">
      <body>{children}</body>
    </html>
  );
}
