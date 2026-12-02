// PURPOSE: Show the member's saved firms, research links and account identity.
// INPUTS/OUTPUTS: A verified session and callback status produce the member overview and any notice.
// DEPENDS ON: The verified-session guard, member saved firms, and themed Button and Icon.
// USED BY: /account, signed-in navigation and the role-based login flow.
// NOTES: The account ID remains on this page for staff promotion. Google linking callbacks return here.
import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/core/icon";
import { requireUser } from "@/lib/access";
import { googleCredentials } from "@/lib/auth";
import { SavedFirms } from "./saved-firms";

export const metadata: Metadata = {
  title: "My account",
  description: "Manage your saved prop firms and find research tools.",
};

const researchLinks = [
  { href: "/compare", label: "Compare firms", description: "Review two programs side by side.", icon: "columns" },
  { href: "/offers", label: "Browse offers", description: "Find challenge prices and discount codes.", icon: "tag" },
  { href: "/blog", label: "News & guides", description: "Read updates and prop firm guides.", icon: "calendar" },
] as const;

export default async function Account({ searchParams }: { searchParams: Promise<{ denied?: string; error?: string }> }) {
  const user = await requireUser();
  const { denied, error } = await searchParams;

  return (
    <>
      {denied === "1" && <p className="mb-5 text-error" role="alert">The admin area is limited to staff accounts.</p>}
      {error && googleCredentials() && (
        <p className="mb-5 text-error" role="alert">
          {error === "access_denied"
            ? "Connecting Google was canceled."
            : "Google could not be connected. Choose the Google account with the same email address."}{" "}
          <Link href="/account/settings" className="rounded-ui text-accent hover:text-white">Account settings</Link>
        </p>
      )}
      <div className="grid items-start gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <SavedFirms />
        <div className="grid min-w-0 gap-6">
          <section aria-labelledby="account-tools" className="min-w-0">
            <h2 id="account-tools" className="text-[length:var(--text-h3)] leading-tight">Research tools</h2>
            <ul className="mt-3 list-none divide-y divide-line border-t border-line p-0">
              {researchLinks.map(({ href, label, description, icon }) => (
                <li key={href}>
                  <Link href={href} className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-ui py-3 hover:text-accent focus-visible:-outline-offset-1">
                    <Icon name={icon} className="size-4! text-accent" />
                    <span className="min-w-0">
                      <span className="block font-semibold">{label}</span>
                      <span className="block text-xs leading-5 text-muted">{description}</span>
                    </span>
                    <Icon className="size-4! text-muted group-hover:text-accent" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="account-profile" className="min-w-0">
            <h2 id="account-profile" className="text-[length:var(--text-h3)] leading-tight">Profile</h2>
            <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 border-t border-line pt-3 text-sm">
              <dt className="text-muted">Name</dt><dd className="wrap-anywhere">{user.name}</dd>
              <dt className="text-muted">Email</dt><dd className="wrap-anywhere">{user.email}</dd>
              <dt className="text-muted">Role</dt><dd><code>{user.role}</code></dd>
              <dt className="text-muted">Account ID</dt><dd><code id="account-id" className="wrap-anywhere">{user.id}</code></dd>
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}
