// PURPOSE: Render the member workspace rail, route navigation and page heading.
// INPUTS/OUTPUTS: The verified member's display details and active route produce the responsive account shell.
// DEPENDS ON: Next.js navigation, themed Avatar, Button and Icon, and the protected account layout.
// USED BY: The overview, profile, saved firms and settings routes.
// NOTES: The layout passes display details only. Each private data source checks the session on the server.
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/core/button";
import { Icon } from "@/components/ui/core/icon";
import { Avatar } from "@/components/ui/core/avatar";

const sections = [
  { href: "/account", label: "Overview", title: "Member account", description: "Pick up your prop firm research.", icon: "columns" },
  { href: "/account/profile", label: "Profile", title: "Profile", description: "Manage your photo and personal details.", icon: "user" },
  { href: "/account/saved-firms", label: "Saved firms", title: "Saved firms", description: "Revisit your shortlisted prop firms.", icon: "heart" },
  { href: "/account/settings", label: "Settings", title: "Settings", description: "Devices, connected accounts, and password.", icon: "sliders" },
] as const;

export function AccountWorkspace({ children, name, image }: { children: ReactNode; name: string; image?: string | null }) {
  const pathname = usePathname().replace(/\/$/, "");
  const active = sections.find(({ href }) => href === pathname) ?? sections[0];

  return (
    <div className="page-container py-6 sm:py-9 lg:py-11">
      <div className="mx-auto grid max-w-[76rem] gap-y-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-x-8 xl:gap-x-10">
        <aside aria-label="Member workspace" className="min-w-0 lg:border-r lg:border-line lg:pr-5">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={name} image={image} size={40} />
            <div className="min-w-0">
              <p className="font-semibold leading-5 wrap-anywhere">{name || "Member"}</p>
              <p className="mt-0.5 text-xs text-muted">Signed in</p>
            </div>
          </div>

          <nav aria-label="Member account navigation" className="mt-4 grid grid-cols-4 gap-1 border-b border-line pb-2 lg:mt-5 lg:grid-cols-1 lg:gap-1.5 lg:border-b-0 lg:pb-0">
            {sections.map(({ href, label, icon }) => (
              <Link key={href} href={href} aria-current={active.href === href ? "page" : undefined}
                className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-ui px-0.5 py-1.5 text-center text-[11px] leading-4 font-medium text-muted hover:bg-white/5 hover:text-cream aria-[current=page]:bg-accent-start/10 aria-[current=page]:text-accent sm:text-sm lg:min-h-10 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-left">
                <Icon name={icon} className="size-4!" />
                {label}
              </Link>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 self-start">
          <header className="mb-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-b border-line pb-4">
            <div className="min-w-0">
              <h1 className="text-[length:var(--text-h1)] leading-tight tracking-tight">{active.title}</h1>
              <p className="mt-1 text-muted">{active.description}</p>
            </div>
            {active.href === "/account" && (
              <Button href="/account/profile" variant="outline" arrow={false}
                className="border-line [&:hover]:[background:var(--color-surface-raised)] [&:hover]:text-cream">
                Edit profile
              </Button>
            )}
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}
