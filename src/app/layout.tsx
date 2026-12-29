// PURPOSE: Define the site document, theme fonts, default metadata, and sitewide staff navigation.
// INPUTS/OUTPUTS: The session and route layout render in the shared document with permission-filtered navigation.
// DEPENDS ON: Next.js Metadata, currentUser, StaffBar, self-hosted DM Sans, and globals.css.
// USED BY: Next.js for the public, member, auth, and admin layouts.
// NOTES: Route groups supply the main landmark targeted by the shared skip link.

import type { Metadata } from "next";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/500-italic.css";
import "@fontsource/dm-sans/600.css";
import { StaffBar } from "@/components/ui/layout/staff-bar";
import { currentUser } from "@/lib/access";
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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();

  return (
    <html lang="en" className="has-[[data-mobile-menu-open]]:overflow-hidden has-[[data-mobile-menu-open]]:[scrollbar-gutter:stable]">
      <body>
        <a href="#main" className="skip-to-content sr-only rounded-ui bg-cream p-2 text-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100]">
          Skip to content
        </a>
        <StaffBar user={user} />
        {children}
      </body>
    </html>
  );
}
