// PURPOSE: Renders an in-page contents list and highlights the current section.
// INPUTS/OUTPUTS: Exports SectionIndex. Accepts ordered section IDs, labels, and optional layout classes.
// DEPENDS ON: React, the corresponding page anchors, theme colors, and Icon.
// USED BY: The component guide, blog articles, and firm overviews.
// NOTES: The list sticks below the headers on desktop and collapses below 1024px.

"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./icon";

type SectionIndexProps = {
  sections: readonly { id: string; label: string }[];
  className?: string;
};

export function SectionIndex({ sections, className = "" }: SectionIndexProps) {
  const [current, setCurrent] = useState(sections[0]?.id);
  const mobileMenu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id));
    const header = document.querySelector("header[data-site-header]");
    let frame = 0;

    function update() {
      const top = (header?.getBoundingClientRect().bottom ?? 88) + 40;
      let active = sections[0]?.id;
      for (const target of targets) {
        if (target && target.getBoundingClientRect().top <= top) active = target.id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
        active = targets.at(-1)?.id ?? active;
      }
      setCurrent(active);
      frame = 0;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [sections]);

  const links = (
    <ul className="grid gap-0.5">
      {sections.map(({ id, label }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={current === id ? "location" : undefined}
            className="block border-s-2 border-transparent px-3 py-1.5 text-muted hover:text-cream aria-[current=location]:border-accent aria-[current=location]:font-medium aria-[current=location]:text-accent"
            onClick={() => { if (mobileMenu.current) mobileMenu.current.open = false; }}
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <nav aria-label="On this page" className={`min-w-0 self-start lg:sticky lg:top-[calc(7rem_+_var(--staff-bar-height))] ${className}`}>
      <div className="hidden lg:block">
        <p className="mb-3 font-semibold">On this page</p>
        {links}
      </div>
      <details ref={mobileMenu} className="group rounded-ui border border-line lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between rounded-ui px-4 py-2.5 font-medium [&::-webkit-details-marker]:hidden">
          On this page <Icon name="down" className="group-open:rotate-180" />
        </summary>
        <div className="px-2 pb-2">{links}</div>
      </details>
    </nav>
  );
}
