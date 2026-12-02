// PURPOSE: Composes Tailwind utilities at the JSX boundary.
// INPUTS/OUTPUTS: Exports tw. Accepts class strings and optional false or empty values and returns a composed class string.
// DEPENDS ON: No external modules. The utility conflict rules are defined here.
// USED BY: Route, layout, and core UI components.
// NOTES: Keeps semantic class names and resolves supported conflicts within the same variant.

/** Compose Tailwind utilities at the JSX boundary.
 * Semantic marker names are retained for variants, test selectors and debugging.
 */
const cache = new Map<string, string>();
function conflictKey(token: string) {
  let depth = 0, split = -1;
  for (let i = 0; i < token.length; i++) {
    if (token[i] === "[") depth++;
    else if (token[i] === "]") depth--;
    else if (token[i] === ":" && depth === 0) split = i;
  }
  const variant = token.slice(0, split + 1), value = token.slice(split + 1).replace(/!$/, "");
  let property = value.match(/^\[([\w-]+):/)?.[1];
  if (!property) {
    if (/^(block|flex|grid|hidden|inline-block|inline-flex)$/.test(value)) property = "display";
    else if (/^(fixed|absolute|relative|sticky)$/.test(value)) property = "position";
    else if (/^font-(normal|medium|semibold|bold)$/.test(value)) property = "font-weight";
    else if (value === "font-sans") property = "font-family";
    else if (value === "italic" || value === "not-italic") property = "font-style";
    else if (value.startsWith("text-[length:")) property = "font-size";
    else if (/^text-(xs|sm|base|lg|xl|\d+xl)$/.test(value)) property = "font-size";
    else if (/^text-(left|right|center)$/.test(value)) property = "text-align";
    else if (value.startsWith("text-")) property = "color";
    else if (value === "border" || /^border-(0|\[length:)/.test(value)) property = "border-width";
    else if (value.startsWith("border-[color:")) property = "border-color";
    else if (/^border-(solid|none|dashed|dotted|double)$/.test(value)) property = "border-style";
    else if (value.startsWith("rounded-")) property = "border-radius";
    else {
      const prefixes: Record<string, string> = {
        "min-w": "min-width", "max-w": "max-width", "min-h": "min-height", "max-h": "max-height",
        "gap-x": "column-gap", "gap-y": "row-gap", "flex-col": "flex-direction", "flex-row": "flex-direction",
        "flex-wrap": "flex-wrap", "flex-nowrap": "flex-wrap", "overflow-x": "overflow-x", "overflow-y": "overflow-y",
        pt: "padding-top", pr: "padding-right", pb: "padding-bottom", pl: "padding-left",
        mt: "margin-top", mr: "margin-right", mb: "margin-bottom", ml: "margin-left",
        p: "padding", px: "padding-inline", py: "padding-block", m: "margin", mx: "margin-inline", my: "margin-block", gap: "gap",
        w: "width", h: "height", top: "top", bottom: "bottom", left: "left", right: "right",
        items: "align-items", justify: "justify-content", leading: "line-height", tracking: "letter-spacing",
        opacity: "opacity", shrink: "flex-shrink", bg: "background", object: "object-fit",
        pointer: "pointer-events", cursor: "cursor", outline: "outline", whitespace: "white-space",
      };
      property = Object.keys(prefixes).find(prefix => value === prefix || value.startsWith(`${prefix}-`));
      if (property) property = prefixes[property];
    }
  }
  return property ? `${variant}|${property}${token.endsWith("!") ? "!" : ""}` : token;
}

export function tw(...values: (string | false | null | undefined)[]): string {
  const names = values.filter(Boolean).join(" ").trim();
  const cached = cache.get(names);
  if (cached) return cached;
  const composed = new Map<string, string>();
  for (const token of names.split(/\s+/).filter(Boolean)) {
    composed.set(conflictKey(token), token);
  }
  const result = [...composed.values()].join(" ");
  if (cache.size > 3000) cache.clear();
  cache.set(names, result);
  return result;
}
