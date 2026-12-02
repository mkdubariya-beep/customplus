// PURPOSE: Displays the firm detail chips and previews offscreen chips with one round trip on load.
// INPUTS/OUTPUTS: Exports FirmDetails. Accepts company facts and renders a focusable horizontal list.
// DEPENDS ON: React, Next.js Image, the program catalog type, browser scrolling, and glass-surface.
// USED BY: app/prop-firms/[slug]/layout.tsx.
// NOTES: The four values share a neutral glass finish. User interaction and reduced motion cancel the scroll preview.

"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { programs } from "./programs";

type CompanyDetails = NonNullable<(typeof programs)[number]["company"]>;

export function FirmDetails({ company }: { company: CompanyDetails }) {
  const rowRef = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    const listeners = new AbortController();
    let frame = 0;

    const stopSweep = () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
      listeners.abort();
    };

    const timer = window.setTimeout(() => {
      const end = row.scrollWidth - row.clientWidth;
      if (end <= 1 || motion.matches || row.scrollLeft !== 0 || row.contains(document.activeElement)) {
        stopSweep();
        return;
      }

      const legDuration = Math.min(1400, Math.max(650, end * 3));
      let startedAt: number | undefined;

      const step = (now: number) => {
        startedAt ??= now;
        const progress = (now - startedAt) / (2 * legDuration);

        if (progress >= 1) {
          row.scrollLeft = 0;
          stopSweep();
          return;
        }

        // A squared sine brings the row to zero speed at the turn and at rest.
        row.scrollLeft = end * Math.sin(Math.PI * progress) ** 2;
        frame = window.requestAnimationFrame(step);
      };

      frame = window.requestAnimationFrame(step);
    }, 450);

    const options = { passive: true, signal: listeners.signal };
    row.addEventListener("pointerdown", stopSweep, options);
    row.addEventListener("wheel", stopSweep, options);
    row.addEventListener("focusin", stopSweep, options);
    motion.addEventListener("change", stopSweep, { signal: listeners.signal });

    return stopSweep;
  }, []);

  return (
    <dl
      ref={rowRef}
      aria-label="Firm information"
      tabIndex={0}
      className="mt-1.5 flex min-w-0 items-center gap-2 overflow-x-auto overscroll-x-contain rounded-ui [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:[outline:1px_solid_var(--focus-ring-color)] focus-visible:outline-offset-2 md:col-start-2 md:col-end-4 md:row-start-2 md:mt-0"
    >
      {([
        ["CEO", company.ceo],
        ["Country", (
          <span key="country" className="flex items-center justify-end gap-1.5">
            <Image src={company.countryFlag} alt="" width={18} height={9} className="h-auto w-[18px] shrink-0" />
            <span>{company.country}</span>
          </span>
        )],
        ["Trustpilot", <span key="rating">{company.trustpilot} <span className="text-xs font-normal text-muted">/ 5.0</span></span>],
        ["Years in operation", <span key="years">{company.years} <span className="text-xs font-normal text-muted">yrs</span></span>],
      ] as const).map(([label, value]) => (
        <div key={label} className="flex shrink-0 items-center gap-2 whitespace-nowrap before:h-3.5 before:w-px before:bg-line first:before:hidden">
          <dt className="text-xs font-medium leading-[17px] text-muted">{label}</dt>
          <dd className="glass-surface min-w-0 rounded-full px-[7px] py-0.5 text-right text-[13px] font-semibold leading-[18px] wrap-anywhere tabular-nums [--glass-opacity:6%] [--glass-sheen:3%] [--glass-blur:6px] md:py-1 md:leading-5">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
