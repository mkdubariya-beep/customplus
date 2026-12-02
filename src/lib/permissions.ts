// PURPOSE: Define which roles can enter the admin area and what each role can do there.
// INPUTS/OUTPUTS: A role and optional permission produce an in-memory authorization decision.
// DEPENDS ON: Role keys stored in User.role and the catalog's immutable primary keys.
// USED BY: Navigation, admin pages, Server Action guards and the role catalog.
// NOTES: Admin access uses the fixed role list. Deployment is required to change permission grants.
import "server-only";

export const permissionLabels = {
  "post:draft": "Save own drafts",
  "post:publish": "Publish drafts",
  "role:manage": "Manage roles",
  "user:assign": "Assign user roles",
} as const;

export type Permission = keyof typeof permissionLabels;

const adminRoles = new Set(["ADMIN", "EDITOR", "MANAGER"]);

export function canAccessAdmin(role: string) {
  return adminRoles.has(role);
}

const grants = new Map<string, readonly Permission[]>([
  ["MEMBER", []],
  ["EDITOR", ["post:draft"]],
  ["MANAGER", ["post:draft", "post:publish"]],
  ["ADMIN", ["post:draft", "post:publish", "role:manage", "user:assign"]],
]);

export function permissionsFor(role: string): readonly Permission[] {
  return grants.get(role) ?? [];
}

export function can(role: string, permission: Permission) {
  return permissionsFor(role).includes(permission);
}

export function isReservedRole(key: string) {
  return key === "MEMBER" || key === "ADMIN";
}
