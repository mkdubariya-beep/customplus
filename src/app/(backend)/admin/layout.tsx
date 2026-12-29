// PURPOSE: Render the staff workspace in the shared page container with a permission-filtered sidebar.
// INPUTS/OUTPUTS: The verified staff role and child content produce sidebar links and the workspace.
// DEPENDS ON: The access guards, permission map, AdminNavigation, and shared layout utilities.
// USED BY: All /admin routes.
// NOTES: The sidebar labels /admin/users as Users. Pages and mutations enforce access before reading or writing.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { requireAdminArea } from "@/lib/access";
import { can } from "@/lib/permissions";
import { AdminNavigation, type AdminNavigationItem } from "./admin-navigation";
import "./admin.css";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireAdminArea();
  const items: AdminNavigationItem[] = [{ href: "/admin", label: "Overview", icon: "columns", group: "Workspace" }];
  if (can(user.role, "post:draft") || can(user.role, "post:publish")) {
    items.push({ href: "/admin/editorial", label: "Editorial", icon: "tag", group: "Workspace" });
  }
  if (can(user.role, "user:assign")) items.push({ href: "/admin/users", label: "Users", icon: "user", group: "Administration" });
  if (can(user.role, "role:manage")) items.push({ href: "/admin/roles", label: "Roles", icon: "sliders", group: "Administration" });

  return (
    <div className="admin-shell">
      <div className="page-container admin-frame">
        <aside className="admin-sidebar" aria-label="Staff workspace">
          <Link className="admin-brand" href="/" aria-label="customplus home">
            <Image src="/icon.svg" alt="" width={28} height={28} unoptimized />
            <span>customplus</span>
          </Link>
          <AdminNavigation items={items} />
        </aside>
        <main className="admin-content" id="main" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
