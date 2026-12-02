// PURPOSE: Renders notifications in a shared toast viewport.
// INPUTS/OUTPUTS: Exports ToastProvider and Toast. Accepts provider timing, toast content, and Radix state props.
// DEPENDS ON: React, Radix Toast and Portal, icon.tsx, and the global glass and overlay utilities.
// USED BY: layout/frame.tsx, layout/component-guide.tsx, and tests/fixtures/core-controls.tsx.
// NOTES: Notifications use a near-opaque glass tint. The provider manages the common viewport and focus return.

"use client";

import { Portal, Toast as Notification } from "radix-ui";
import { createContext, useContext, useRef, type ComponentProps, type ReactNode } from "react";
import { tw } from "@/styles/tw";
import { Icon } from "./icon";

type ToastProviderProps = {
  children: ReactNode;
  duration?: number;
};

const RestoreFocus = createContext<(() => void) | undefined>(undefined);

export function ToastProvider({ children, duration }: ToastProviderProps) {
  const viewport = useRef<HTMLOListElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  function restoreFocus() {
    const list = viewport.current;
    if (!list?.contains(document.activeElement) || list.querySelectorAll('li[data-state="open"]').length > 1) return;
    if (previousFocus.current?.isConnected) previousFocus.current.focus({ preventScroll: true });
    else if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }

  return (
    <Notification.Provider duration={duration}>
      <RestoreFocus.Provider value={restoreFocus}>{children}</RestoreFocus.Provider>
      <Portal.Root asChild>
        <Notification.Viewport
          ref={viewport}
          onFocusCapture={event => {
            const from = event.relatedTarget;
            if (from instanceof HTMLElement && !event.currentTarget.contains(from)) previousFocus.current = from;
          }}
          className={tw(
            "pointer-events-none fixed end-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[calc(var(--z-dialog)+3)] flex w-80 max-w-[calc(100vw-1.5rem)] flex-col gap-2 sm:end-5 sm:bottom-5",
          )}
        />
      </Portal.Root>
    </Notification.Provider>
  );
}

type ToastProps = Omit<ComponentProps<typeof Notification.Root>, "title" | "asChild"> & {
  title: string;
};

export function Toast({ title, children, type = "background", className, onOpenChange, ...props }: ToastProps) {
  const restoreFocus = useContext(RestoreFocus);
  return (
    <Notification.Root
      {...props}
      type={type}
      onOpenChange={open => {
        // Leave the viewport before its last focused notification unmounts and pauses future timers.
        if (!open) restoreFocus?.();
        onOpenChange?.(open);
      }}
      data-overlay-panel
      className={tw(
        "overlay-panel glass-surface glass-panel pointer-events-auto flex items-start gap-3 rounded-ui p-4 text-cream shadow-lg inset-shadow-[0_1px_0_#ffffff0f]",
        "data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=cancel]:transition-transform",
        className,
      )}
    >
      <div className="min-w-0 flex-1 wrap-anywhere">
        <Notification.Title className="font-semibold">{title}</Notification.Title>
        {children != null && <Notification.Description className="mt-1 text-sm text-muted">{children}</Notification.Description>}
      </div>
      <Notification.Close type="button" aria-label="Dismiss notification"
        className="grid size-8 shrink-0 place-items-center rounded-ui text-muted hover:text-cream">
        <Icon name="close" />
      </Notification.Close>
    </Notification.Root>
  );
}
