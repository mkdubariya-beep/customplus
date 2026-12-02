// PURPOSE: Renders compact single-choice and multi-select filters.
// INPUTS/OUTPUTS: Exports FilterGroup with a controlled selection and change handler. Multi-select filters accept an array of values.
// DEPENDS ON: Radix RadioGroup and Checkbox, Icon, styles/tw.ts, and Mint Sky tokens.
// USED BY: layout/component-guide.tsx, layout/firm-finder.tsx, and app/blog/article-list.tsx.
// NOTES: Multi-select pills toggle one choice at a time. Single-choice filters can use a clear value. Only selection changes pill colors, and touch pills are at least 36px high.

"use client";

import { tw } from "@/styles/tw";
import { Checkbox, RadioGroup } from "radix-ui";
import { Icon } from "./icon";

type Choice = { value: string; label: string; disabled?: boolean };

type FilterProps = {
  options: Choice[];
  label?: string;
} & (
  | {
    multiple?: false;
    value: string;
    onValueChange: (value: string) => void;
    variant?: "default" | "pill" | "glass";
    clearValue?: string;
  }
  | {
    multiple: true;
    value: string[];
    onValueChange: (value: string[]) => void;
    variant: "pill";
  }
);

export function FilterGroup(props: FilterProps) {
  const { options, label = "Filter by category", variant = "default" } = props;
  if (props.multiple) {
    const { value, onValueChange } = props;
    return (
      <div role="group" aria-label={label} className="filters flex flex-wrap gap-1.5">
        {options.map(option => {
          const selected = value.includes(option.value);
          return (
            <Checkbox.Root
              key={option.value}
              checked={selected}
              disabled={option.disabled}
              className={tw("filter-chip", styles.pill)}
              onCheckedChange={checked => onValueChange(checked === true
                ? [...value, option.value]
                : value.filter(selectedValue => selectedValue !== option.value))}
            >
              <Icon name={selected ? "close" : "plus"} className="me-1.5 size-3!" />
              {option.label}
            </Checkbox.Root>
          );
        })}
      </div>
    );
  }

  const { value, onValueChange, clearValue } = props;
  return (
    <RadioGroup.Root
      className={tw("filters flex flex-wrap", variant === "pill" ? "gap-1.5" : styles.root)}
      value={value}
      onValueChange={onValueChange}
      aria-label={label}
      orientation="horizontal"
      loop
    >
      {options.map((option) => {
        const showIcon = clearValue !== undefined && option.value !== clearValue;
        const selected = option.value === value;
        return (
          <RadioGroup.Item
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className={tw("filter-chip", variant === "pill" ? styles.pill : styles.chip, variant === "glass" && styles.glass)}
            onClick={showIcon && selected ? event => {
              event.preventDefault();
              onValueChange(clearValue);
            } : undefined}
          >
            {showIcon && <Icon name={selected ? "close" : "plus"} className="me-1.5 size-3!" />}
            {option.label}
          </RadioGroup.Item>
        );
      })}
    </RadioGroup.Root>
  );
}

const styles = {
  root: "mt-6 [@media(width>767px)]:gap-[9px] [@media(width<=767px)]:gap-2",
  chip: [
    String.raw`[transition:background_0.16s] min-h-[var(--control-height)] text-[length:var(--text-body)]`,
    String.raw`leading-[var(--line-body)] px-3 py-1.5 rounded-ui border border-solid`,
    String.raw`border-[color:var(--color-line)] [&:hover]:border-[color:var(--color-accent)]`,
    String.raw`[&.selected]:[background:var(--gradient-accent)] [&.selected]:text-ink`,
    String.raw`[&.selected]:border-[color:var(--color-accent)] [&[data-state="checked"]]:[background:var(--gradient-accent)]`,
    String.raw`[&[data-state="checked"]]:text-ink [&[data-state="checked"]]:border-[color:var(--color-accent)]`,
  ].join(" "),
  glass: [
    String.raw`[&[data-state="checked"]]:[background:linear-gradient(135deg,color-mix(in_srgb,var(--color-accent-start)_12%,transparent),color-mix(in_srgb,var(--color-accent-end)_5%,transparent))]`,
    String.raw`[&[data-state="checked"]]:text-accent [&[data-state="checked"]]:border-[color:color-mix(in_srgb,var(--color-accent)_40%,transparent)]`,
    String.raw`[&[data-state="checked"]]:inset-shadow-[0_1px_0_#ffffff0f]`,
  ].join(" "),
  pill: [
    "inline-flex min-h-8 items-center rounded-full border border-line bg-ink/45 px-3 text-xs font-medium text-muted",
    "data-[state=checked]:bg-cream/8 data-[state=checked]:text-cream",
    "[@media(pointer:coarse)]:min-h-9",
  ].join(" "),
} as const;
