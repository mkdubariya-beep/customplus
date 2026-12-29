// PURPOSE: Render the signed-in header avatar and its account dropdown.
// INPUTS/OUTPUTS: Profile display details and menu state produce the avatar, account link, and sign-out action.
// DEPENDS ON: Shared Avatar, Better Auth sign-out, Next.js Link, and Radix DropdownMenu.
// USED BY: SiteHeader.
// NOTES: The menu stays open during sign-out so it can display an error and allow retry.

"use client";

import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { useSignOut } from "@/components/auth-controls";
import { Avatar } from "@/components/ui/core/avatar";

export type HeaderAccount = { name: string; image?: string | null };

const item = "flex min-h-9 cursor-pointer items-center rounded-md px-2 outline-none data-[highlighted]:bg-surface-raised data-[highlighted]:text-accent data-[disabled]:opacity-60";

export function HeaderAccountMenu({ account, open, onOpenChange }: {
  account: HeaderAccount;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { error, pending, signOut } = useSignOut();

  return (
    <DropdownMenu.Root modal={false} open={open} onOpenChange={onOpenChange}>
      <DropdownMenu.Trigger
        aria-label="Account menu"
        className="inline-grid size-9 shrink-0 place-items-center rounded-full ring-1 ring-transparent hover:ring-line data-[state=open]:ring-accent/40"
      >
        <Avatar name={account.name} image={account.image} size={32} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={8} collisionPadding={12}
          className="z-[var(--z-dropdown)] w-48 max-w-[var(--radix-dropdown-menu-content-available-width)] rounded-ui border border-line bg-surface p-1 text-sm text-cream shadow-lg">
          <DropdownMenu.Label className="truncate px-2 py-1.5 text-xs font-medium text-muted">
            {account.name || "Member"}
          </DropdownMenu.Label>
          <DropdownMenu.Separator className="my-1 border-t border-line" />
          <DropdownMenu.Item asChild>
            <Link href="/account" className={item}>My account</Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item className={item} disabled={pending} onSelect={event => {
            event.preventDefault();
            void signOut();
          }}>
            {pending ? "Signing out…" : "Sign out"}
          </DropdownMenu.Item>
          {error && <p role="alert" className="px-2 py-1 text-xs text-error">Sign-out failed. Try again.</p>}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
