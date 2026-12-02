// PURPOSE: Render the themed staff shell with account controls and a permission-filtered sidebar.
// INPUTS/OUTPUTS: Staff permissions and the child route produce the workspace and its navigation.
// DEPENDS ON: The access guards, permission map, Hub Theme controls, AdminNavigation and admin.css.
// USED BY: All /admin routes.
// NOTES: Admin pages and mutations also enforce access before reading or writing data.
import Link from "next/link";
import type { ReactNode } from "react";
import { SignOut } from "@/components/auth-controls";
import { Tag } from "@/components/ui/core/tag";
import { requireAdminArea } from "@/lib/access";
import { can } from "@/lib/permissions";
import { AdminNavigation, type AdminNavigationItem } from "./admin-navigation";
import "./admin.css";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireAdminArea();
  const items: AdminNavigationItem[] = [{ href: "/admin", label: "Overview", icon: "columns" }];
  if (can(user.role, "post:draft") || can(user.role, "post:publish")) {
    items.push({ href: "/admin/editorial", label: "Editorial", icon: "tag" });
  }
  if (can(user.role, "user:assign")) items.push({ href: "/admin/users", label: "People", icon: "user" });
  if (can(user.role, "role:manage")) items.push({ href: "/admin/roles", label: "Roles", icon: "sliders" });

  return (
    <div className="admin-shell">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-surface focus:p-3">
        Skip to content
      </a>
      <header className="admin-topbar">
        <div className="page-container admin-topbar-content">
          <Link className="admin-brand" href="/" aria-label="customplus home">customplus</Link>
          <nav className="admin-account-nav" aria-label="Site and account">
            <Link href="/blog" className="admin-link">Blog</Link>
            <Link href="/account" className="admin-link">My account</Link>
            <SignOut className="admin-link" />
          </nav>
        </div>
      </header>
      <div className="page-container admin-frame">
        <aside className="admin-sidebar glass-surface rounded-ui">
          <div className="admin-sidebar-heading">
            <p>Staff workspace</p>
            <Tag>{user.role}</Tag>
          </div>
          <AdminNavigation items={items} />
        </aside>
        <main className="admin-content" id="main" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
