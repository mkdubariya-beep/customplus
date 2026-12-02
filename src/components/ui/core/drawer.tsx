// PURPOSE: Displays a modal panel that slides up on phones and opens centered on wider screens.
// INPUTS/OUTPUTS: Exports Drawer. Accepts a trigger, title, optional description, content, and Radix open state props.
// DEPENDS ON: Radix Dialog, icon.tsx, styles/tw.ts, glass-surface, and the shared overlay animation rules.
// USED BY: layout/component-guide.tsx and tests/fixtures/core-controls.tsx.
// NOTES: Phones use a denser glass tint and slide-up motion. The centered layout starts at 640px. Radix handles focus and dismissal.

"use client";

import { Dialog } from "radix-ui";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { tw } from "@/styles/tw";
import { Icon } from "./icon";

type DrawerProps = Pick<ComponentProps<typeof Dialog.Root>, "open" | "defaultOpen" | "onOpenChange"> & {
  trigger: ReactElement;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
};

export function Drawer({
  trigger, title, description, children, className, ...rootProps
}: DrawerProps) {
  return (
    <Dialog.Root {...rootProps}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay-backdrop fixed inset-0 z-[var(--z-dialog)] bg-black/60 sm:bg-black/70 sm:backdrop-blur-[9px]" data-overlay-backdrop />
        <Dialog.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          data-overlay-panel
          className={tw(
            "overlay-panel glass-surface fixed z-[calc(var(--z-dialog)+1)] flex flex-col rounded-ui bg-ink/90 text-cream inset-shadow-[0_1px_0_#ffffff0f] backdrop-blur-sm",
            "max-sm:inset-x-0 max-sm:bottom-0 max-sm:max-h-[85dvh] max-sm:border-x-0 max-sm:border-b-0 max-sm:shadow-lg",
            "sm:top-1/2 sm:left-1/2 sm:w-[560px] sm:max-h-[90dvh] sm:bg-ink/75 sm:shadow-(--shadow-modal)",
            "sm:[transform:translate(-50%,_-50%)] sm:[--overlay-base-transform:translate(-50%,_-50%)]",
            "max-sm:motion-safe:data-[state=open]:animate-[drawer-enter_180ms_ease-out]",
            "max-sm:motion-safe:data-[state=closed]:animate-[drawer-exit_150ms_ease-in]",
            className,
          )}
        >
          <div className="flex items-start justify-between gap-4 px-[var(--panel-padding)] pt-[var(--panel-padding)]">
            <div className="min-w-0 wrap-anywhere">
              <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
              {description && <Dialog.Description className="mt-1 text-sm text-muted">{description}</Dialog.Description>}
            </div>
            <Dialog.Close type="button" aria-label="Close drawer"
              className="grid size-9 shrink-0 place-items-center rounded-ui text-muted hover:text-cream">
              <Icon name="close" />
            </Dialog.Close>
          </div>
          <div className="min-h-0 overflow-y-auto overscroll-contain px-[var(--panel-padding)] pt-4 pb-[max(var(--panel-padding),env(safe-area-inset-bottom))]">
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
