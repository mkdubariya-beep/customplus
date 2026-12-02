// PURPOSE: Offer password and configured Google sign-in and explain OAuth return errors.
// INPUTS/OUTPUTS: Session state and callback status produce a sign-in page or a role-based redirect.
// DEPENDS ON: The split auth layout, AccountForm, GoogleButton and Better Auth provider configuration.
// USED BY: Public navigation and protected-route redirects.
// NOTES: Provider error codes map to fixed messages. Unverified sessions go to email verification.
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountForm, GoogleButton } from "@/components/auth-controls";
import { currentUser, signedInPath } from "@/lib/access";
import { googleCredentials } from "@/lib/auth";

export const metadata = { title: "Sign in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; verified?: string }> }) {
  const user = await currentUser();
  if (user) redirect(user.emailVerified ? signedInPath(user.role) : "/verify-email");
  const { error, verified } = await searchParams;
  if (error === "email_not_verified") redirect("/verify-email");
  let notice = "";
  if (error === "account_not_linked") notice = "Sign in with your existing method, then connect Google in account settings.";
  else if (error === "access_denied") notice = "Google sign-in was canceled.";
  else if (error) notice = "Google sign-in could not be completed. Please try again.";
  return (
    <>
      <h1 id="account-title" className="text-[length:var(--text-display)] leading-tight">Sign in</h1>
      {notice && <p className="mt-2 text-error" role="alert">{notice}</p>}
      {verified === "1" && <p className="mt-2 text-accent" role="status">Email verified. Sign in to continue.</p>}
      <AccountForm />
      {googleCredentials() && <GoogleButton separated />}
      <p className="mt-5 text-muted">
        New to customplus?{" "}
        <Link href="/signup" className="rounded-ui font-medium text-accent hover:text-white">Create an account</Link>
      </p>
    </>
  );
}
