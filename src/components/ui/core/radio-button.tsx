// PURPOSE: Renders a labeled group of mutually exclusive radio options.
// INPUTS/OUTPUTS: Exports RadioButton. Accepts a group label, option array, and Radix group props.
// DEPENDS ON: React, Radix RadioGroup, and styles/tw.ts.
// USED BY: layout/component-guide.tsx and tests/fixtures/core-controls.tsx.
// NOTES: Radix handles keyboard navigation and named form values. Disabled options are skipped.

"use client";

import { RadioGroup } from "radix-ui";
import { useId, type ComponentProps } from "react";
import { tw } from "@/styles/tw";

type RadioButtonProps = Omit<ComponentProps<typeof RadioGroup.Root>, "children" | "asChild"> & {
  label: string;
  options: readonly { value: string; label: string; disabled?: boolean }[];
};

export function RadioButton({
  label, options, orientation = "vertical", className, ...props
}: RadioButtonProps) {
  const labelId = useId();

  return (
    <div className="grid min-w-0 gap-1.5">
      <span id={labelId} className="text-sm font-medium">{label}</span>
      <RadioGroup.Root
        aria-labelledby={labelId}
        {...props}
        orientation={orientation}
        className={tw("flex flex-col items-start gap-1 data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:flex-wrap data-[orientation=horizontal]:gap-x-4", className)}
      >
        {options.map(option => (
          <RadioGroup.Item
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className="group inline-flex min-h-9 items-center gap-2.5 rounded-ui px-2 text-start text-sm focus-visible:outline-offset-1"
          >
            <span aria-hidden="true" className={tw(
              "grid size-4 shrink-0 place-items-center rounded-ui border [background:var(--text-field-background)]",
              "border-[color:color-mix(in_srgb,var(--color-line),var(--color-cream)_40%)]",
              "group-data-[state=checked]:border-[color:var(--text-field-focus)] group-[&:hover:not(:disabled)]:border-[color:var(--text-field-focus)]",
            )}>
              <RadioGroup.Indicator className="size-2 rounded-ui [background:var(--text-field-focus)]" />
            </span>
            {option.label}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
