// PURPOSE: Renders a named stroke icon as inline SVG.
// INPUTS/OUTPUTS: Exports Icon. Accepts an optional name and className.
// DEPENDS ON: SVG path data in this file and styles/tw.ts.
// USED BY: Shared navigation, table action menus, account pages, core controls, and the component guide.
// NOTES: The default is an arrow. All icons are decorative.

import { tw } from "@/styles/tw";

export function Icon({
  name = "arrow",
  className = "",
}: {
  name?:
    "arrow" | "search" | "menu" | "more" | "close" | "down" | "plus" | "check" | "left" | "calendar" | "heart" | "columns" | "tag" | "user" | "sliders";
  className?: string;
}) {
  const paths = {
    arrow: "M5 12h14M12 5l7 7-7 7",
    search: "m21 21-4.4-4.4M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0",
    menu: "M4 7h16M4 12h16M4 17h16",
    more: "M12 4a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm0 7a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm0 7a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
    close: "m6 6 12 12M6 18 18 6",
    down: "m6 9 6 6 6-6",
    plus: "M12 5v14M5 12h14",
    check: "m5 12 4 4L19 6",
    left: "M19 12H5m7 7-7-7 7-7",
    calendar: "M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8 3v4m8-4v4M4 10h16",
    heart: "M12 20.5 4.35 13.2C.65 9.65 2.65 4.5 7 4.5c2.2 0 3.85 1.2 5 2.75 1.15-1.55 2.8-2.75 5-2.75 4.35 0 6.35 5.15 2.65 8.7L12 20.5Z",
    columns: "M5 5h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm7 0v14M7 9h2m6 0h2m-10 4h2m6 0h2",
    tag: "M4 5h8l8 8-7 7-9-9V5Zm4 4h.01",
    user: "M5 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
    sliders: "M4 7h4m4 0h8M4 17h8m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm4 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  };
  return (
    <svg
      className={tw(styles, className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

const styles = [
  "icon",
  String.raw`shrink-0 w-4 h-4 [.button_&]:[transition:transform_var(--duration-fast)] [.button_&]:w-4 [.button_&]:h-4`,
  String.raw`[.checkbox-control_&]:w-3.5 [.checkbox-control_&]:h-3.5`,
  String.raw`[.faq-trigger_&]:[transition:transform_var(--duration-fast)] [.select-trigger_&]:w-4 [.select-trigger_&]:h-4`,
  String.raw`[.select-trigger_&]:[color:var(--menu-muted)] [.select-trigger_&]:[transition:transform_150ms_ease]`,
  String.raw`[.select-indicator_&]:w-4 [.select-indicator_&]:h-4`,
  String.raw`[.button:hover_&]:[transform:translateX(3px)] [.faq-trigger[data-state="open"]_&]:[transform:rotate(180deg)]`,
  String.raw`[.select-trigger[data-state="open"]_&]:[transform:rotate(180deg)]`,
].join(" ");
