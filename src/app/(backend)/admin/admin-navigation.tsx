// PURPOSE: Group permitted admin links and highlight the current route or its section.
// INPUTS/OUTPUTS: Allowed links and the browser pathname produce accessible navigation.
// DEPENDS ON: Next.js Link and usePathname, and Hub Theme icons.
// USED BY: The admin layout.
// NOTES: The server supplies permitted links and independently guards each route.
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { Icon } from "@/components/ui/core/icon";

const groups = ["Workspace", "Administration"] as const;

export type AdminNavigationItem = {
  href: string;
  label: string;
  icon: ComponentProps<typeof Icon>["name"];
  group: (typeof groups)[number];
};

export function AdminNavigation({ items }: { items: AdminNavigationItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin sections" className="admin-navigation">
      {groups.map(group => {
        const entries = items.filter(item => item.group === group);
        if (entries.length === 0) return null;

        return (
          <div className="admin-nav-group" key={group}>
            <p>{group}</p>
            <ul>
              {entries.map(({ href, label, icon }) => {
                const current = pathname === href ? "page" : href !== "/admin" && pathname.startsWith(href + "/") ? "location" : undefined;
                return (
                  <li key={href}>
                    <Link href={href} aria-current={current}>
                      <Icon name={icon} />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
