// PURPOSE: Renders a themed action button or navigation link.
// INPUTS/OUTPUTS: Exports Button. Accepts a variant and native button props or a destination and link label.
// DEPENDS ON: Next.js Link, icon.tsx, and styles/tw.ts.
// USED BY: app/not-found.tsx, layout/account-page.tsx, layout/homepage-content.tsx, layout/component-guide.tsx, and date-time-picker.tsx.
// NOTES: Link mode can show an arrow. The three variants share control dimensions.

import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { tw } from "@/styles/tw";
import { Icon } from "./icon";

type ButtonProps = {
  variant?: "primary" | "outline" | "text";
  className?: string;
} & (
  | (ButtonHTMLAttributes<HTMLButtonElement> & { href?: never; arrow?: never })
  | { href: string; arrow?: boolean; children: ReactNode }
);

export function Button({
  href,
  arrow = true,
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  const classes = tw(styles.base, styles[variant], className);

  if (href !== undefined) {
    return (
      <Link href={href} className={classes}>
        {children}
        {arrow && <Icon />}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}

const styles = {
  base: [
    "button",
    String.raw`inline-flex items-center justify-center font-medium`,
    String.raw`[transition:background_var(--duration-fast),_color_var(--duration-fast)]`,
    String.raw`min-h-[var(--control-height)] text-[length:var(--text-body)] leading-[var(--line-body)] px-3 py-1.5`,
    String.raw`rounded-ui border border-solid border-[color:transparent] gap-[var(--control-gap)]`,
  ].join(" "),
  primary: [
    "button-primary",
    String.raw`[background:var(--gradient-accent)] text-ink [box-shadow:none]`,
    String.raw`[transition:opacity_var(--duration-action)_var(--ease-action)]`,
    String.raw`[&:hover:not(:disabled):not([aria-disabled="true"])]:opacity-[var(--opacity-action-hover)]`,
  ].join(" "),
  outline: [
    "button-outline",
    String.raw`bg-transparent border-[color:color-mix(in_srgb,var(--color-line),var(--color-cream)_40%)]`,
    String.raw`[&:hover]:[background:var(--color-cream)] [&:hover]:text-ink`,
  ].join(" "),
  text: [
    "button-text",
    String.raw`justify-start px-0 [&:hover]:text-accent`,
  ].join(" "),
} as const;
