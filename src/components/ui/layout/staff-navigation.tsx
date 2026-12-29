// PURPOSE: Render pinned staff navigation with the signed-in name, role, and right-aligned sign-out action.
// INPUTS/OUTPUTS: Staff identity, allowed menu items, and the pathname produce the staff bar.
// DEPENDS ON: Next.js navigation, HeaderDropdown, SignOut, Icon, Tag, and theme tokens.
// USED BY: StaffBar.
// NOTES: View site appears inside admin. The account and sign-out use a second row on narrow screens.

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { SignOut } from "@/components/auth-controls";
import { Icon } from "@/components/ui/core/icon";
import { Tag } from "@/components/ui/core/tag";
import { HeaderDropdown, type HeaderMenuItem } from "./header";

const control = "inline-flex min-h-8 items-center gap-1 rounded-md px-2 whitespace-nowrap text-cream hover:bg-surface-raised hover:text-white aria-[current=page]:bg-surface-raised aria-[current=page]:text-accent";
const menuTrigger = `${control} [&_svg]:size-3 data-[active]:text-accent data-[state=open]:bg-surface-raised`;

export function StaffNavigation({ name, role, editorial, management }: {
  name: string;
  role: string;
  editorial: HeaderMenuItem[];
  management: HeaderMenuItem[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const inAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <nav aria-label="Staff navigation" data-staff-navigation className="sticky top-0 z-[calc(var(--z-header)_+_1)] h-[var(--staff-bar-height)] border-b border-line bg-surface">
      <div className="page-container grid h-full grid-cols-[minmax(0,1fr)_auto] grid-rows-2 items-center gap-x-2 text-xs font-medium sm:flex">
        <div className="col-span-2 flex items-center gap-1">
          <Link href="/admin" className={`${control} text-white!`} aria-label="Admin overview" title="Admin overview"
            aria-current={pathname === "/admin" ? "page" : undefined}>
            <Icon name="columns" />
          </Link>
          {[{ label: "Editorial", items: editorial }, { label: "Manage", items: management }].map(({ label, items }) => (
            items.length > 0 && <HeaderDropdown key={label} label={label} items={items} section={pathname}
              triggerClassName={menuTrigger} open={openMenu === label}
              onOpenChange={next => setOpenMenu(current => next ? label : current === label ? null : current)}
              onNavigate={destination => router.push(destination)} />
          ))}
        </div>
        <div className="flex min-w-0 items-center gap-2 sm:ms-auto">
          <span className="truncate sm:max-w-56" title={name}>{name}</span>
          <span className="shrink-0 text-accent capitalize"><Tag>{role.toLowerCase()}</Tag></span>
        </div>
        <div className="relative flex shrink-0 items-center gap-1">
          {inAdmin && (
            <Link href="/" className={control} title="View site">
              <Icon name="left" />
              <span className="sr-only min-[26.25rem]:not-sr-only">View site</span>
            </Link>
          )}
          <SignOut
            className={`${control} disabled:opacity-60`}
            errorClassName="absolute end-0 top-full w-max rounded-ui border border-line bg-surface px-2 py-1 text-xs text-error"
          />
        </div>
      </div>
    </nav>
  );
}
