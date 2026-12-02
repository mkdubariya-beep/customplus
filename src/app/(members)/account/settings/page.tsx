// PURPOSE: Display the current session and connect the verified member's Google sign-in method.
// INPUTS/OUTPUTS: The current user and their provider records produce device, Google and password controls.
// DEPENDS ON: The session guard, Prisma Account, Better Auth, themed controls and the Google mark.
// USED BY: The account Settings tab at /account/settings.
// NOTES: Google error and success callbacks return to the account overview. Provider tokens are never read.
import type { Metadata } from "next";
import Image from "next/image";
import { GoogleButton } from "@/components/auth-controls";
import { Icon } from "@/components/ui/core/icon";
import { Tag } from "@/components/ui/core/tag";
import { requireUser } from "@/lib/access";
import { googleCredentials } from "@/lib/auth";
import { db } from "@/lib/db";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = {
  title: "Account settings",
  description: "View your current session and manage sign-in methods.",
};

const heading = "text-[length:var(--text-h3)] leading-tight";
const item = "mt-3 flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-3";

export default async function AccountSettingsPage() {
  const { id: userId } = await requireUser();
  const googleEnabled = Boolean(googleCredentials());
  const [googleAccount, credentialAccount] = await Promise.all([
    db().account.findFirst({ where: { userId, providerId: "google" }, select: { id: true } }),
    db().account.findFirst({ where: { userId, providerId: "credential", password: { not: null } }, select: { id: true } }),
  ]);

  return (
    <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
      <section aria-labelledby="current-session" className="min-w-0">
        <h2 id="current-session" className={heading}>Current session</h2>
        <div className={item}>
          <span className="inline-flex items-center gap-2.5 font-medium">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent-start" />
            This browser
          </span>
          <span className="text-accent"><Tag>Current device</Tag></span>
        </div>
      </section>

      <section aria-labelledby="connected-accounts" className="min-w-0">
        <h2 id="connected-accounts" className={heading}>Connected accounts</h2>
        <div className={item}>
          <div className="flex min-w-0 items-center gap-2.5">
            <Image alt="" src="/images/google-sign-in-mark.png" width={200} height={204} className="h-auto w-[18px] shrink-0" />
            <span className="font-medium">Google</span>
          </div>
          <span className={googleAccount ? "text-accent" : "text-muted"}>
            <Tag>{googleAccount ? "Connected" : googleEnabled ? "Not connected" : "Unavailable"}</Tag>
          </span>
        </div>
        {googleEnabled && !googleAccount && (
          <>
            <p className="mt-3 text-sm text-muted">Connect the Google account with the same email address to use it for sign-in.</p>
            <GoogleButton connect />
          </>
        )}
      </section>

      <section aria-labelledby="update-password" className="min-w-0 border-y border-line sm:col-span-2">
        {credentialAccount ? (
          <details className="group">
            <summary className="cursor-pointer list-none py-4 hover:text-accent focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
              <h2 className={`${heading} flex flex-wrap items-center justify-between gap-x-4 gap-y-2`}>
                <span id="update-password">Update password</span>
                <span className="flex min-h-7 items-center gap-2 text-sm font-medium text-muted">
                  <span className="group-open:hidden">View form</span>
                  <span className="hidden group-open:inline">Hide form</span>
                  <Icon name="down" className="size-4! group-open:rotate-180" />
                </span>
              </h2>
            </summary>
            <PasswordForm />
          </details>
        ) : (
          <div className="py-4">
            <h2 id="update-password" className={heading}>Password</h2>
            <p className="mt-1 text-sm text-muted">This account uses a connected provider to sign in.</p>
          </div>
        )}
      </section>
    </div>
  );
}
