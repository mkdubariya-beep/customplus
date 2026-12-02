// PURPOSE: Renders a soft diagonal shine across a short span of text.
// INPUTS/OUTPUTS: Exports ShinyText. Accepts text, a base color, and an optional highlight color.
// DEPENDS ON: React, browser CSS gradients and animations, and Tailwind utilities.
// USED BY: The headline accent in layout/account-page.tsx.
// NOTES: The shine sweeps left to right for two seconds and rests for one. Honors motion and color preferences.

import type { CSSProperties } from "react";

export function ShinyText({
  text,
  color,
  shineColor = "#ffffff",
}: {
  text: string;
  color: string;
  shineColor?: string;
}) {
  const palette = {
    "--fp-shiny-color": color,
    "--fp-shiny-light": shineColor,
  } as CSSProperties;

  return (
    <>
      <style href="customplus-shiny-text" precedence="default">{`
        @property --fp-shiny-center {
          syntax: "<percentage>";
          inherits: false;
          initial-value: -22%;
        }

        @keyframes customplus-shiny-text {
          from { --fp-shiny-center: -22%; }
          66.6667%, to { --fp-shiny-center: 122%; }
        }

        @media (prefers-reduced-motion: no-preference) and (forced-colors: none) {
          @supports (background-clip: text) {
            .customplus-shiny-text {
              background-image: linear-gradient(
                120deg,
                var(--fp-shiny-color) calc(var(--fp-shiny-center) - 20%),
                color-mix(in srgb, var(--fp-shiny-color), var(--fp-shiny-light) 15%) calc(var(--fp-shiny-center) - 16%),
                color-mix(in srgb, var(--fp-shiny-color), var(--fp-shiny-light) 50%) calc(var(--fp-shiny-center) - 12%),
                var(--fp-shiny-light) calc(var(--fp-shiny-center) - 4%),
                var(--fp-shiny-light) calc(var(--fp-shiny-center) + 4%),
                color-mix(in srgb, var(--fp-shiny-color), var(--fp-shiny-light) 50%) calc(var(--fp-shiny-center) + 12%),
                color-mix(in srgb, var(--fp-shiny-color), var(--fp-shiny-light) 15%) calc(var(--fp-shiny-center) + 16%),
                var(--fp-shiny-color) calc(var(--fp-shiny-center) + 20%)
              );
              background-clip: text;
              color: transparent;
              animation: customplus-shiny-text 3s ease-in-out infinite;
            }
          }
        }
      `}</style>
      <span className="customplus-shiny-text inline-block [color:var(--fp-shiny-color)]" style={palette}>
        {text}
      </span>
    </>
  );
}
