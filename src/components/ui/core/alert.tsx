// PURPOSE: Renders a message banner with a severity tone and optional dismissal.
// INPUTS/OUTPUTS: Exports Alert. Accepts a title, body, tone, optional dismissal handler, and div props.
// DEPENDS ON: React, icon.tsx, styles/tw.ts, glass-surface, and theme color tokens.
// USED BY: layout/component-guide.tsx and tests/fixtures/core-controls.tsx.
// NOTES: Info banners keep their 4px status stripe over the glass border. Errors default to role alert. Other tones default to role status.

"use client";

import type { ComponentPropsWithRef, ReactNode } from "react";
import { tw } from "@/styles/tw";
import { Icon } from "./icon";

const plainBanner = "border border-line border-s-4 bg-current/5";
const surfaces = {
  info: "glass-surface [--glass-sheen:3%] [&]:[border-inline-start:4px_solid_var(--color-muted)]",
  success: plainBanner + " border-s-success",
  warning: plainBanner + " border-s-warning",
  error: plainBanner + " border-s-error",
} as const;

type AlertProps = Omit<ComponentPropsWithRef<"div">, "title"> & {
  title?: ReactNode;
  tone?: keyof typeof surfaces;
  onDismiss?: () => void;
};

export function Alert({ title, children, tone = "info", onDismiss, role, className, ...props }: AlertProps) {
  return (
    <div
      {...props}
      role={role ?? (tone === "error" ? "alert" : "status")}
      className={tw("flex items-start gap-3 rounded-ui px-4 py-3 text-cream", surfaces[tone], className)}
    >
      <div className="min-w-0 flex-1 wrap-anywhere">
        {title && <strong className="block font-semibold">{title}</strong>}
        {children}
      </div>
      {onDismiss && (
        <button type="button" aria-label="Dismiss alert" onClick={onDismiss}
          className="grid size-8 shrink-0 place-items-center rounded-ui text-muted hover:text-cream">
          <Icon name="close" />
        </button>
      )}
    </div>
  );
}
