// PURPOSE: Displays a floating panel positioned beside its trigger.
// INPUTS/OUTPUTS: Exports Popover. Accepts trigger, title, content, position, and display and open state options.
// DEPENDS ON: Radix Popover, icon.tsx, styles/tw.ts, and global glass and overlay utilities.
// USED BY: date-time-picker.tsx, layout/component-guide.tsx, layout/firm-finder.tsx, and tests/fixtures/core-controls.tsx.
// NOTES: The panel uses an 82% charcoal tint by default. Radix positions and dismisses it. A hidden header still supplies its accessible title.

"use client";

import { Popover as Floating } from "radix-ui";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { tw } from "@/styles/tw";
import { Icon } from "./icon";

type PopoverProps = Pick<ComponentProps<typeof Floating.Root>, "open" | "defaultOpen" | "onOpenChange"> &
  Pick<ComponentProps<typeof Floating.Content>, "side" | "align" | "className"> & {
    trigger: ReactElement;
    title: string;
    children: ReactNode;
    hideHeader?: boolean;
  };

export function Popover({
  trigger, title, children, side = "bottom", align = "start", className, hideHeader = false, ...rootProps
}: PopoverProps) {
  return (
    <Floating.Root {...rootProps}>
      <Floating.Trigger asChild>{trigger}</Floating.Trigger>
      <Floating.Portal>
        <Floating.Content
          side={side}
          align={align}
          sideOffset={6}
          collisionPadding={12}
          data-overlay-panel
          className={tw(
            "overlay-panel z-[calc(var(--z-dialog)+2)] w-72 max-w-[var(--radix-popover-content-available-width)] max-h-[var(--radix-popover-content-available-height)] origin-[var(--radix-popover-content-transform-origin)] overflow-y-auto overscroll-contain wrap-anywhere rounded-ui p-4 text-cream",
            "glass-surface glass-panel [--glass-tint:82%] shadow-lg inset-shadow-[0_1px_0_#ffffff0f]",
            className,
          )}
        >
          {hideHeader ? <Floating.Title className="sr-only">{title}</Floating.Title> : (
            <div className="mb-2 flex items-start justify-between gap-3">
              <Floating.Title className="text-base font-semibold">{title}</Floating.Title>
              <Floating.Close type="button" aria-label="Close popover"
                className="grid size-8 shrink-0 place-items-center rounded-ui text-muted hover:text-cream">
                <Icon name="close" />
              </Floating.Close>
            </div>
          )}
          {children}
        </Floating.Content>
      </Floating.Portal>
    </Floating.Root>
  );
}
