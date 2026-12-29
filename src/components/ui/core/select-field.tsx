// PURPOSE: Renders a themed Radix select field for forms and sorting.
// INPUTS/OUTPUTS: Exports SelectField with controlled selection or a form default, option records, and optional form metadata.
// DEPENDS ON: React, Radix Select, icon.tsx, and global glass, menu, and overlay styles.
// USED BY: Homepage content, the component guide, and admin role assignment.
// NOTES: Menus use dense charcoal glass. The sort panel aligns to the current item. Other panels position beside the trigger.

"use client";

import { tw } from "@/styles/tw";
import { Select } from "radix-ui";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "./icon";

type Choice = { value: string; label: string; disabled?: boolean };
type Selection =
  | { value: string; onValueChange: (value: string) => void; defaultValue?: never }
  | { defaultValue: string; value?: never; onValueChange?: never };

export function SelectField({
  id,
  label,
  value,
  defaultValue,
  onValueChange,
  options,
  name,
  disabled = false,
  variant = "default",
}: {
  id: string;
  label?: string;
  options: Choice[];
  name?: string;
  disabled?: boolean;
  variant?: "default" | "sort";
} & Selection) {
  const [inputMode, setInputMode] = useState<"pointer" | "keyboard">("pointer");
  const [open, setOpen] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    // Reopening during the exit animation reuses the mounted Radix content.
    // Restore its selected option when the initial mount autofocus cannot run.
    const frame = requestAnimationFrame(() => {
      const panel = content.current;
      if (!panel || panel.contains(document.activeElement)) return;
      const option = panel.querySelector<HTMLElement>('[role="option"][data-state="checked"]:not([data-disabled])')
        || panel.querySelector<HTMLElement>('[role="option"]:not([data-disabled])');
      option?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);
  function handleKeyDown(event: KeyboardEvent) {
    if (!["Shift", "Control", "Alt", "Meta"].includes(event.key)) setInputMode("keyboard");
  }
  return (
    <Select.Root
      open={open}
      onOpenChange={setOpen}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      name={name}
      disabled={disabled}
    >
      <Select.Trigger id={id} className={tw(styles.trigger)} aria-label={label} data-select-variant={variant}
        onPointerDown={() => setInputMode("pointer")} onKeyDownCapture={handleKeyDown}>
        <Select.Value>
          {options.find((option) => option.value === value)?.label}
        </Select.Value>
        <Select.Icon asChild>
          <Icon name="down" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          ref={content}
          data-overlay-panel
          className={tw(styles.content, "overlay-panel")}
          data-select-variant={variant}
          data-menu-input={inputMode}
          onKeyDownCapture={handleKeyDown}
          onPointerMoveCapture={() => setInputMode("pointer")}
          onPointerDownCapture={() => setInputMode("pointer")}
          position={variant === "sort" ? "item-aligned" : "popper"}
          align="end"
          sideOffset={6}
          collisionPadding={16}
        >
          <Select.ScrollUpButton className={tw(styles.scroll)}>
            <Icon name="down" className={tw("rotate-180")} />
          </Select.ScrollUpButton>
          <Select.Viewport className={tw(styles.viewport)}>
            {options.map((option) => (
              <Select.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className={tw(styles.item)}
              >
                <Select.ItemText>{variant === "sort" ? <span className={tw(styles.optionLabel)}>{option.label}</span> : option.label}</Select.ItemText>
                <Select.ItemIndicator className={tw(styles.indicator)}>
                  <Icon name="check" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
          <Select.ScrollDownButton className={tw(styles.scroll)}>
            <Icon name="down" />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

const styles = {
  trigger: [
    "select-trigger",
    String.raw`inline-flex items-center justify-between min-w-0 text-left [background:var(--menu-surface)]`,
    String.raw`[color:var(--menu-foreground)] transition-colors duration-150 enabled:hover:[background-color:var(--menu-highlight)]`,
    String.raw`min-h-[var(--control-height)] text-[length:var(--text-body)] leading-[var(--line-body)] px-3 py-1.5`,
    String.raw`rounded-ui border border-solid border-[color:var(--menu-border)] gap-2`,
    String.raw`[.field_&]:w-full [.field_&]:[background:var(--color-ink)] [.field_&]:text-cream`,
    String.raw`[.field_&]:min-h-[var(--control-height-large)] [.field_&]:leading-[var(--line-body)] [.field_&]:px-3 [.field_&]:py-2`,
    String.raw`[.field_&]:rounded-ui [.field_&]:border [.field_&]:border-solid`,
    String.raw`[.field_&]:border-[color:var(--color-line)]`,
    String.raw`[&[data-disabled]]:cursor-not-allowed [&[data-disabled]]:opacity-[0.4] [&[data-select-variant="sort"]]:min-h-9`,
    String.raw`[&[data-select-variant="sort"]]:text-[length:var(--text-small)]`,
    String.raw`[&[data-select-variant="sort"]]:leading-[var(--line-small)] [&[data-select-variant="sort"]]:px-3`,
    String.raw`[&[data-select-variant="sort"]]:py-2 [&[data-select-variant="sort"]]:gap-2`,
    String.raw`[@media(width>767px)]:[.field_&]:text-[length:var(--text-body)] [@media(width<=767px)]:[.field_&]:text-[length:16px]`,
    String.raw`[&_>_span:first-child]:overflow-x-hidden [&_>_span:first-child]:overflow-y-hidden`,
    String.raw`[&_>_span:first-child]:[text-overflow:ellipsis] [&_>_span:first-child]:whitespace-nowrap`,
    String.raw`[&[data-select-variant="sort"]_>_span:first-child]:font-semibold`,
    String.raw`[&[data-select-variant="sort"]_>_span:first-child]:px-2`,
  ].join(" "),
  content: [
    "select-content",
    String.raw`[z-index:calc(var(--z-dialog)_+_10)] min-w-[var(--radix-select-trigger-width,_128px)] max-w-[calc(100vw_-_32px)]`,
    String.raw`max-h-[var(--radix-select-content-available-height)] overflow-x-hidden overflow-y-hidden`,
    String.raw`glass-surface glass-panel [color:var(--menu-foreground)]`,
    String.raw`[transform-origin:var(--radix-select-content-transform-origin,_var(--radix-dropdown-menu-content-transform-origin,_top))]`,
    "rounded-ui",
  ].join(" "),
  viewport: [
    "select-viewport",
    String.raw`p-1`,
  ].join(" "),
  item: [
    "select-item",
    String.raw`relative flex items-center justify-between cursor-pointer [user-select:none] outline-none min-h-8.5 pr-8 pl-2`,
    String.raw`text-[length:var(--text-body)] leading-[var(--line-body)] py-1.5 rounded-ui gap-2`,
    String.raw`[&[data-highlighted]]:[background:var(--menu-highlight)] [&[data-highlighted]]:[color:var(--menu-foreground)]`,
    String.raw`[&[data-disabled]]:opacity-[0.4] [&[data-disabled]]:pointer-events-none`,
    String.raw`[.select-content[data-menu-input="keyboard"]_&[data-highlighted]]:[outline:1px_solid_var(--focus-ring-color)]`,
    String.raw`[.select-content[data-menu-input="keyboard"]_&[data-highlighted]]:[outline-offset:-2px]`,
  ].join(" "),
  indicator: [
    "select-indicator",
    String.raw`absolute right-2.5 [color:var(--menu-check)]`,
    String.raw`[.select-content[data-select-variant="sort"]_&]:[color:var(--menu-muted)]`,
  ].join(" "),
  scroll: [
    "select-scroll",
    String.raw`grid [place-items:center] h-6.5`,
  ].join(" "),
  optionLabel: [
    "select-option-label",
    String.raw`[.select-content[data-select-variant="sort"]_&]:font-semibold [.select-content[data-select-variant="sort"]_&]:px-2`,
  ].join(" "),
} as const;
