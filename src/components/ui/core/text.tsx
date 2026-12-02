// PURPOSE: Provides a consistent skin for input and textarea elements.
// INPUTS/OUTPUTS: Exports TextField. Accepts native input props or textarea props with multiline enabled.
// DEPENDS ON: React, styles/tw.ts, and field sizing tokens in app/globals.css.
// USED BY: layout/account-page.tsx, layout/component-guide.tsx, date-time-picker.tsx, and the core controls fixture.
// NOTES: Native validation and refs are preserved. Textareas can resize vertically.

import { tw } from "@/styles/tw";
import type { ComponentPropsWithRef } from "react";

type TextFieldProps =
  | (ComponentPropsWithRef<"input"> & { multiline?: false })
  | (ComponentPropsWithRef<"textarea"> & { multiline: true });

export function TextField(props: TextFieldProps) {
  if (props.multiline) {
    const { multiline, className, ...textareaProps } = props;
    return <textarea {...textareaProps} className={tw(textControl, className)} />;
  }

  const { multiline, className, ...inputProps } = props;
  return <input {...inputProps} className={tw(textControl, className)} />;
}

const textControl = [
  "text-control",
  String.raw`[&:is(input)]:block [&:is(input)]:w-full [&:is(input)]:min-w-0 [&:is(input)]:min-h-[var(--text-field-height)]`,
  String.raw`[&:is(input)]:[background:var(--text-field-background)] [&:is(input)]:[color:var(--text-field-foreground)]`,
  String.raw`[&:is(input)]:not-italic [&:is(input)]:font-normal [&:is(input)]:leading-[20px] [&:is(input)]:font-sans`,
  String.raw`[&:is(input)]:outline-none [&:is(input)]:[outline-offset:0] [&:is(input)]:[box-shadow:none]`,
  String.raw`[&:is(input)]:[transition:none] [&:is(input)]:h-[var(--text-field-height)]`,
  String.raw`[&:is(input)]:px-[var(--text-field-padding-x)] [&:is(input)]:py-0 [&:is(input)]:rounded-ui`,
  String.raw`[&:is(input)]:border [&:is(input)]:border-solid [&:is(input)]:border-[color:var(--text-field-border)]`,
  String.raw`[@media(width>767px)]:[&:is(input)]:text-[length:13px] [&:is(textarea)]:block [&:is(textarea)]:w-full`,
  String.raw`[&:is(textarea)]:min-w-0 [&:is(textarea)]:[background:var(--text-field-background)]`,
  String.raw`[&:is(textarea)]:[color:var(--text-field-foreground)] [&:is(textarea)]:not-italic [&:is(textarea)]:font-normal`,
  String.raw`[&:is(textarea)]:leading-[20px] [&:is(textarea)]:font-sans [&:is(textarea)]:outline-none`,
  String.raw`[&:is(textarea)]:[outline-offset:0] [&:is(textarea)]:[box-shadow:none] [&:is(textarea)]:[transition:none]`,
  String.raw`[&:is(textarea)]:h-auto [&:is(textarea)]:min-h-[var(--text-area-min-height)] [&:is(textarea)]:resize-y`,
  String.raw`[&:is(textarea)]:px-[var(--text-field-padding-x)] [&:is(textarea)]:py-3`,
  String.raw`[&:is(textarea)]:rounded-ui [&:is(textarea)]:border [&:is(textarea)]:border-solid`,
  String.raw`[&:is(textarea)]:border-[color:var(--text-field-border)] [@media(width>767px)]:[&:is(textarea)]:text-[length:13px]`,
  String.raw`[@media(width<=767px)]:[&:is(input)]:text-[length:16px] [@media(width<=767px)]:[&:is(textarea)]:text-[length:16px]`,
  String.raw`[&::placeholder]:[color:var(--text-field-placeholder)] [&::placeholder]:opacity-[1] [&:focus]:outline-none`,
  String.raw`[&:focus]:[box-shadow:none] [&:focus]:border-[color:var(--text-field-focus)] [&:focus-visible]:outline-none`,
  String.raw`[&:focus-visible]:[box-shadow:none] [&:focus-visible]:border-[color:var(--text-field-focus)]`,
  String.raw`[&[aria-invalid="true"]]:border-[color:var(--text-field-error)] [&:disabled]:cursor-not-allowed`,
  String.raw`[&:disabled]:opacity-[.55] [&[aria-invalid="true"]:focus]:border-[color:var(--text-field-error)]`,
].join(" ");
