// PURPOSE: Configure verified password and Google sign-in with database-backed sessions.
// INPUTS/OUTPUTS: Runtime settings produce the auth server and optional Google provider configuration.
// DEPENDS ON: Better Auth, Prisma, Next.js after and the SMTP verification sender.
// USED BY: The auth route, account screens and request guards.
// NOTES: Existing accounts connect Google explicitly. Role remains server-owned and read fresh.
import "server-only";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { after } from "next/server";
import { db } from "./db";
import { sendVerificationMail } from "./verification-mail";

export function googleCredentials() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : undefined;
}

function createAuth() {
  const secret = process.env.BETTER_AUTH_SECRET;
  const baseURL = process.env.BETTER_AUTH_URL;
  if (!secret || !baseURL) throw new Error("BETTER_AUTH_SECRET and BETTER_AUTH_URL are required.");
  const google = googleCredentials();
  return betterAuth({
    appName: "customplus",
    baseURL,
    secret,
    database: prismaAdapter(db(), { provider: "postgresql" }),
    emailAndPassword: { enabled: true, requireEmailVerification: true },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      expiresIn: 3600,
      async sendVerificationEmail({ user, url }) {
        after(async () => {
          try {
            await sendVerificationMail(user.email, url);
          } catch {
            console.error("Verification email delivery failed. Check SMTP configuration and availability.");
          }
        });
      },
    },
    socialProviders: google ? {
      google: {
        ...google,
        requireEmailVerification: true,
        mapProfileToUser(profile) {
          const googleHostsMail = profile.email?.toLowerCase().endsWith("@gmail.com") || Boolean(profile.hd);
          return { emailVerified: profile.email_verified === true && googleHostsMail };
        },
      },
    } : {},
    account: {
      encryptOAuthTokens: true,
      accountLinking: { disableImplicitLinking: true, trustedProviders: ["google"] },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/link-social") return;
        const session = await getSessionFromCtx(ctx);
        if (session && !session.user.emailVerified) {
          throw new APIError("FORBIDDEN", { code: "EMAIL_NOT_VERIFIED", message: "Verify your email before connecting Google." });
        }
      }),
    },
    session: { cookieCache: { enabled: false } },
    user: {
      additionalFields: {
        role: { type: "string", required: true, defaultValue: "MEMBER", input: false },
      },
    },
    advanced: { cookiePrefix: "customplus", database: { joins: true } },
  });
}

let instance: ReturnType<typeof createAuth> | undefined;
export function getAuth() {
  return (instance ??= createAuth());
}
