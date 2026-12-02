// PURPOSE: Renders breadcrumb navigation starting at Home.
// INPUTS/OUTPUTS: Exports Breadcrumbs. Accepts ordered labels and optional URLs.
// DEPENDS ON: Next.js Link and styles/tw.ts.
// USED BY: layout/component-guide.tsx and app/blog/[slug]/page.tsx.
// NOTES: Items without a URL are shown as text.

import { tw } from "@/styles/tw";
import Link from "next/link";

export function Breadcrumbs({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className={tw(styles)}>
      <ol>
        <li>
          <Link href="/">Home</Link>
        </li>
        {items.map((item, i) => (
          <li key={i}>
            <span aria-hidden="true">/</span>
            {item.href ? (
              <Link href={item.href}>{item.label}</Link>
            ) : (
              <span aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

const styles = [
  "breadcrumbs",
  String.raw`pt-6 pb-0 text-muted text-[length:var(--text-small)] leading-[var(--line-small)] px-0 [&_ol]:list-none [&_ol]:flex`,
  String.raw`[&_ol]:flex-wrap [&_ol]:p-0 [&_ol]:m-0 [&_ol]:gap-2.5 [&_li]:flex [&_li]:gap-2.5 [&_[aria-current]]:text-cream`,
  String.raw`[&_a:hover]:text-accent`,
].join(" ");
