// PURPOSE: Help new and existing users finish email verification or request a fresh link.
// INPUTS/OUTPUTS: Session state and verification results produce feedback or a role-based redirect.
// DEPENDS ON: The split auth layout, Better Auth, the verification form and the current database session.
// USED BY: Registration, unverified sign-in, protected routes and email callbacks.
// NOTES: Better Auth validates tokens. Query parameters only control the feedback shown here.
import Link from "next/link";
import { redirect } from "next/navigation";
import { VerificationForm } from "@/components/auth-controls";
import { currentUser, signedInPath } from "@/lib/access";

export const metadata = { title: "Verify your email" };

export default async function VerifyEmail({ searchParams }: { searchParams: Promise<{ error?: string; complete?: string }> }) {
  const user = await currentUser();
  const { error, complete } = await searchParams;
  if (user?.emailVerified) redirect(signedInPath(user.role));
  if (complete === "1" && !error && !user) redirect("/login?verified=1");
  return (
    <>
      <h1 id="account-title" className="text-[length:var(--text-display)] leading-tight">Verify your email</h1>
      {error
        ? <p className="mt-2 text-error" role="alert">That verification link is invalid or has expired. Request a fresh link below.</p>
        : <p className="mt-2 text-muted">Open the verification link in your inbox to continue to your account.</p>}
      <VerificationForm accountEmail={user?.email} />
      {!user && <Link href="/login" className="mt-5 inline-block rounded-ui font-medium text-accent hover:text-white">Back to sign in</Link>}
    </>
  );
}
