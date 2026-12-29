// PURPOSE: Render themed Better Auth controls for credentials, verification, Google and sign-out.
// INPUTS/OUTPUTS: Account forms and shared sign-out controls call Better Auth and show styled feedback or navigate.
// DEPENDS ON: Better Auth, the mounted /api/auth endpoint, themed Button and TextField, and the local Google mark.
// USED BY: Login, signup, verification, account settings and the site headers.
// NOTES: Sign-in goes through verification. Successful sign-out reloads Home with the session cleared.
"use client";

import { createAuthClient } from "better-auth/react";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/core/button";
import { TextField } from "@/components/ui/core/text";

const auth = createAuthClient();
const verificationCallback = "/verify-email?complete=1";
const fieldStyle = "grid gap-1.5";
const authFormStyle = "mt-7 grid gap-4 [--text-field-background:var(--color-surface)] [--text-field-border:var(--color-line)]";

export function AccountForm({ signup = false }: { signup?: boolean }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    setError("");
    setPending(true);
    try {
      const result = signup
        ? await auth.signUp.email({ name: String(form.get("name")).trim(), email, password, callbackURL: verificationCallback })
        : await auth.signIn.email({ email, password, callbackURL: verificationCallback });
      if (result.error?.code === "EMAIL_NOT_VERIFIED") {
        window.location.assign("/verify-email");
        return;
      }
      if (result.error) {
        setError(result.error.message || "Unable to complete this request.");
        return;
      }
      if (signup) window.location.assign("/verify-email");
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form aria-labelledby="account-title" className={authFormStyle} onSubmit={submit}>
      {signup && <label className={fieldStyle}>
        <span className="font-medium">Your name</span>
        <TextField name="name" autoComplete="name" placeholder="Alex Morgan" required maxLength={100} />
      </label>}
      <label className={fieldStyle}>
        <span className="font-medium">Email address</span>
        <TextField name="email" type="email" autoComplete="email" placeholder="alex@example.com" required />
      </label>
      <label className={fieldStyle}>
        <span className="font-medium">Password</span>
        <TextField name="password" type="password" minLength={signup ? 8 : undefined} maxLength={128}
          autoComplete={signup ? "new-password" : "current-password"} required
          aria-describedby={signup ? "signup-password-note" : undefined} />
        {signup && <small id="signup-password-note" className="text-muted">Use at least 8 characters.</small>}
      </label>
      {error && <p className="text-error" role="alert">{error}</p>}
      <Button type="submit" className="mt-1 w-full" disabled={pending}>
        {pending ? "Please wait…" : signup ? "Create account" : "Sign in"}
      </Button>
    </form>
  );
}

export function VerificationForm({ accountEmail }: { accountEmail?: string }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function resend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    setPending(true);
    setMessage("");
    setError("");
    try {
      const result = await auth.sendVerificationEmail({ email, callbackURL: verificationCallback });
      if (result.error) setError(result.error.message || "Could not request a verification link.");
      else setMessage("If this address is awaiting verification, a new link is on its way.");
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form aria-labelledby="account-title" className={authFormStyle} onSubmit={resend}>
      <label className={fieldStyle}>
        <span className="font-medium">Email address</span>
        <TextField type="email" name="email" autoComplete="email" required
          defaultValue={accountEmail} readOnly={Boolean(accountEmail)} />
      </label>
      <Button type="submit" className="mt-1 w-full" disabled={pending}>
        {pending ? "Requesting…" : "Send verification link"}
      </Button>
      {message && <p className="text-accent" role="status">{message}</p>}
      {error && <p className="text-error" role="alert">{error}</p>}
    </form>
  );
}

export function GoogleButton({ connect = false, separated = false }: { connect?: boolean; separated?: boolean }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setPending(true);
    setError("");
    try {
      const result = connect
        ? await auth.linkSocial({ provider: "google", callbackURL: "/account", errorCallbackURL: "/account" })
        : await auth.signIn.social({ provider: "google", callbackURL: verificationCallback, errorCallbackURL: "/login" });
      if (result.error) {
        setError(result.error.status === 429 ? "Too many attempts. Wait a moment and try again." : "Could not start Google sign-in. Try again.");
        setPending(false);
      }
    } catch {
      setError("Could not reach the sign-in service. Try again.");
      setPending(false);
    }
  }

  return (
    <div className="mt-4">
      {separated && <div className="mb-3 flex items-center gap-3 text-[length:var(--text-small)] text-muted">
        <span className="h-px flex-1 bg-line" aria-hidden="true" />
        or
        <span className="h-px flex-1 bg-line" aria-hidden="true" />
      </div>}
      <Button type="button" variant="outline" onClick={start} disabled={pending}
        className={`${connect ? "" : "w-full "}border-[color:var(--color-line)] bg-surface [&:hover]:[background:var(--color-surface-raised)] [&:hover]:text-cream`}>
        <Image src="/images/google-sign-in-mark.png" width={200} height={204} alt="" className="h-auto w-[18px] shrink-0" />
        {pending ? "Opening Google…" : connect ? "Connect Google" : "Continue with Google"}
      </Button>
      {error && <p className="mt-2 text-error" role="alert">{error}</p>}
    </div>
  );
}

export function useSignOut() {
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);

  async function signOut() {
    setError(false);
    setPending(true);
    try {
      const result = await auth.signOut();
      if (result.error) return setError(true);
      window.location.assign("/");
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return { error, pending, signOut };
}

export function SignOut({ className = "text-button", errorClassName }: {
  className?: string;
  errorClassName?: string;
}) {
  const { error, pending, signOut } = useSignOut();
  return (
    <>
      <button type="button" className={className} onClick={signOut} disabled={pending}>Sign out</button>
      {error && <small role="alert" className={errorClassName}>Sign-out failed. Try again.</small>}
    </>
  );
}
