// PURPOSE: Render admin links and highlight the current section.
// INPUTS/OUTPUTS: Allowed links and the browser pathname produce accessible navigation.
// DEPENDS ON: Next.js Link and usePathname, and Hub Theme icons.
// USED BY: The admin layout.
// NOTES: The server supplies permitted links and independently guards each route.
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { Icon } from "@/components/ui/core/icon";

export type AdminNavigationItem = { href: string; label: string; icon: ComponentProps<typeof Icon>["name"] };

export function AdminNavigation({ items }: { items: AdminNavigationItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin sections" className="admin-navigation">
      {items.map(({ href, label, icon }) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
          <Icon name={icon} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
