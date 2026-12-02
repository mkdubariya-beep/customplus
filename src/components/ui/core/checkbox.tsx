// PURPOSE: Styles a Radix checkbox and its checked and mixed indicators.
// INPUTS/OUTPUTS: Exports CheckboxField. Accepts the native Radix checkbox props.
// DEPENDS ON: Radix Checkbox, icon.tsx, and styles/tw.ts.
// USED BY: layout/component-guide.tsx and tests/fixtures/core-controls.tsx.
// NOTES: Radix owns form participation. Mixed state uses a dash.

"use client";

import { tw } from "@/styles/tw";
import { Checkbox } from "radix-ui";
import type { ComponentProps } from "react";
import { Icon } from "./icon";

export function CheckboxField({ className, ...props }: ComponentProps<typeof Checkbox.Root>) {
  return (
    <Checkbox.Root
      {...props}
      className={tw(checkboxControl, className)}
    >
      <Checkbox.Indicator className="group flex items-center justify-center">
        <Icon name="check" className="group-data-[state=indeterminate]:hidden" />
        <span aria-hidden="true" className="hidden h-0.5 w-2.5 bg-current group-data-[state=indeterminate]:block" />
      </Checkbox.Indicator>
    </Checkbox.Root>
  );
}

const checkboxControl = [
  "checkbox-control",
  String.raw`grid size-[22px] shrink-0 place-items-center rounded-ui border [background:var(--text-field-background)]`,
  String.raw`border-[color:color-mix(in_srgb,var(--color-line),var(--color-cream)_40%)] hover:enabled:border-[color:var(--text-field-focus)]`,
  String.raw`[&:is([data-state="checked"],[data-state="indeterminate"])]:[background:var(--gradient-accent)]`,
  String.raw`[&:is([data-state="checked"],[data-state="indeterminate"])]:text-ink [&:is([data-state="checked"],[data-state="indeterminate"])]:border-[color:var(--text-field-focus)]`,
  String.raw`aria-invalid:border-[color:var(--text-field-error)]`,
].join(" ");
