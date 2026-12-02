// PURPOSE: Enforce verified sessions, admin eligibility and staff permissions on protected requests.
// INPUTS/OUTPUTS: Request headers produce the current user or a redirect. A role determines the signed-in landing path.
// DEPENDS ON: Better Auth database sessions, React cache and the TypeScript permission map.
// USED BY: Layouts, auth return pages, account pages and every protected admin action.
// NOTES: Admin checks use the current database role with the session cookie cache disabled.
import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "./auth";
import { can, canAccessAdmin, type Permission } from "./permissions";

export const currentUser = cache(async () => {
  const session = await getAuth().api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  });
  return session?.user ?? null;
});

export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!user.emailVerified) redirect("/verify-email");
  return user;
}

export function signedInPath(role: string) {
  return canAccessAdmin(role) ? "/admin" : "/account";
}

export async function requireAdminArea() {
  const user = await requireUser();
  if (!canAccessAdmin(user.role)) redirect("/account?denied=1");
  return user;
}

export async function requireAdminPermission(permission: Permission) {
  const user = await requireAdminArea();
  if (!can(user.role, permission)) redirect("/admin?denied=1");
  return user;
}
