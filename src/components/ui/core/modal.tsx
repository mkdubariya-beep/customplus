// PURPOSE: Provides a controlled Radix dialog with a close control and focus restoration.
// INPUTS/OUTPUTS: Exports Modal. Accepts open state, a close callback, title, content, and optional classes.
// DEPENDS ON: React, Radix Dialog, icon.tsx, and the glass-surface and overlay styles in app/globals.css.
// USED BY: layout/component-guide.tsx.
// NOTES: The panel uses dark glass above a dimmed backdrop. Exit keeps the last content and returns focus to the opener.

"use client";

import { tw } from "@/styles/tw";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { Icon } from "./icon";

/** Controlled Radix dialog with focus restoration. */
export function Modal({
  open,
  onClose,
  title,
  children,
  className = "",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const returnFocus = useRef<HTMLElement | null>(null);
  const content = useRef<HTMLDivElement>(null);
  const [retained, setRetained] = useState({ title, children, className });
  useLayoutEffect(() => {
    if (open) setRetained({ title, children, className });
  }, [open, title, children, className]);
  const displayed = open ? { title, children, className } : retained;
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay
          className={tw(styles.overlay, "overlay-backdrop")}
          data-overlay-backdrop
        />
        <Dialog.Content
          ref={content}
          className={tw(styles.panel, displayed.className, "overlay-panel")}
          data-overlay-panel
          aria-label={displayed.title}
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            // Controlled dialogs may have multiple triggers.
            // Radix traps focus; remember the actual opener for restoration.
            returnFocus.current =
              document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
            const initial =
              content.current?.querySelector<HTMLElement>("[data-autofocus]");
            if (initial) {
              event.preventDefault();
              initial.focus();
            }
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (returnFocus.current?.isConnected) returnFocus.current.focus();
          }}
        >
          <div className={tw(styles.header)}>
            <Dialog.Title className="text-[length:var(--text-h3)] font-medium text-cream">
              {displayed.title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                className={tw(styles.close)}
                aria-label="Close dialog"
              >
                <Icon name="close" />
              </button>
            </Dialog.Close>
          </div>
          {displayed.children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const styles = {
  panel: [
    "modal",
    String.raw`[--overlay-base-transform:translate(-50%,_-50%)] fixed top-[50%] left-[50%] [transform:translate(-50%,_-50%)]`,
    String.raw`glass-surface bg-ink/65 text-cream max-h-[90dvh] overflow-y-auto inset-shadow-[0_1px_0_#ffffff0f] shadow-(--shadow-modal)`,
    String.raw`[z-index:calc(var(--z-dialog)_+_1)] w-[min(560px,_calc(100vw_-_32px))] p-[var(--panel-padding)] m-0`,
    "rounded-ui",
  ].join(" "),
  overlay: [
    "modal-overlay",
    String.raw`fixed top-0 right-0 bottom-0 left-0 [z-index:var(--z-dialog)] bg-black/70 [backdrop-filter:blur(9px)]`,
  ].join(" "),
  header: "modal-header flex items-center justify-between mb-4 gap-4.5",
  close: [
    "icon-button",
    String.raw`inline-flex items-center justify-center bg-transparent [transition:background_160ms] w-[var(--control-height)]`,
    String.raw`h-[var(--control-height)] rounded-ui border border-solid border-[color:var(--color-line)]`,
    String.raw`[&:hover]:[background:var(--color-line)]`,
  ].join(" "),
} as const;
