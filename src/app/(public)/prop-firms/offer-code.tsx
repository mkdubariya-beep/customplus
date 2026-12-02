// PURPOSE: Renders a coupon code with a working clipboard action and feedback.
// INPUTS/OUTPUTS: Accepts a code. Writes it to the browser clipboard and announces the result.
// DEPENDS ON: React, the Clipboard API, the core Button, and glass-surface.
// USED BY: The Offers tab on firm profiles.
// NOTES: The dashed copy control has a soft glass sheen. The offer card tells readers whether the code is a demo.

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/core/button";

export function OfferCode({ code }: { code: string }) {
  const [result, setResult] = useState<"ready" | "copied" | "failed">("ready");

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  }

  return (
    <div className="min-w-0">
      <Button
        type="button"
        variant="text"
        aria-label={`Copy code ${code}`}
        className="glass-surface w-full min-w-40 justify-between gap-5 bg-ink/40 px-3 text-cream [--glass-sheen:3%] [--glass-blur:6px] [&]:[border:1px_dashed_var(--color-line)] hover:bg-ink/65 [&:hover]:text-cream"
        onClick={copyCode}
      >
        <span className="font-mono text-sm font-semibold tracking-wide">{code}</span>
        <span className="text-xs text-muted">{result === "copied" ? "Copied" : "Copy"}</span>
      </Button>
      <span role="status" className={result === "failed" ? "mt-2 block text-xs text-muted" : "sr-only"}>
        {result === "copied" && `Copied ${code}.`}
        {result === "failed" && `Clipboard unavailable. Code: ${code}.`}
      </span>
    </div>
  );
}
