// PURPOSE: Show staff navigation only to verified accounts with admin workspace access.
// INPUTS/OUTPUTS: A verified staff session supplies the account name, role, and allowed links.
// DEPENDS ON: The server permission map, HeaderDropdown item types, and StaffNavigation.
// USED BY: The application root layout.
// NOTES: Editorial shortcuts open filtered post tables. Routes and actions enforce their own permissions.
import { can, canAccessAdmin } from "@/lib/permissions";
import type { HeaderMenuItem } from "./header";
import { StaffNavigation } from "./staff-navigation";

export function StaffBar({ user }: { user: { emailVerified: boolean; name: string; role: string } | null }) {
  if (!user?.emailVerified || !canAccessAdmin(user.role)) return null;

  const { role } = user;
  const canDraft = can(role, "post:draft");
  const canPublish = can(role, "post:publish");
  const editorial: HeaderMenuItem[] = [];
  if (canDraft || canPublish) editorial.push({
    destination: "/admin/editorial", label: "Open Editorial", description: "Open the editorial workspace.",
  });
  if (canDraft) editorial.push({
    destination: "/admin/editorial?scope=mine", label: "My drafts", description: "See drafts you wrote.",
  });
  if (canPublish) editorial.push({
    destination: "/admin/editorial?scope=review", label: "Review queue", description: "See all drafts awaiting review.",
  });

  const management: HeaderMenuItem[] = [];
  if (can(role, "user:assign")) management.push({
    destination: "/admin/users", label: "Users", icon: "user", description: "Find accounts and assign roles.",
  });
  if (can(role, "role:manage")) management.push({
    destination: "/admin/roles", label: "Roles", icon: "sliders", description: "Manage roles and see their permissions.",
  });

  return <StaffNavigation name={user.name.trim() || "Staff account"} role={role} editorial={editorial} management={management} />;
}
