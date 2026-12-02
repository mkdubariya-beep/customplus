// PURPOSE: Offer verified email/password registration and configured Google sign-up.
// INPUTS/OUTPUTS: The current session and provider settings determine the form or role-based redirect.
// DEPENDS ON: The split auth layout, AccountForm, GoogleButton, Better Auth and the database MEMBER default.
// USED BY: Public navigation and the login page.
// NOTES: Both registration methods use the same server-owned default role.
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountForm, GoogleButton } from "@/components/auth-controls";
import { currentUser, signedInPath } from "@/lib/access";
import { googleCredentials } from "@/lib/auth";

export const metadata = { title: "Create account" };

export default async function Signup() {
  const user = await currentUser();
  if (user) redirect(user.emailVerified ? signedInPath(user.role) : "/verify-email");
  return (
    <>
      <h1 id="account-title" className="text-[length:var(--text-display)] leading-tight">Create account</h1>
      <AccountForm signup />
      {googleCredentials() && <GoogleButton separated />}
      <p className="mt-5 text-muted">
        Already registered?{" "}
        <Link href="/login" className="rounded-ui font-medium text-accent hover:text-white">Sign in</Link>
      </p>
    </>
  );
}
