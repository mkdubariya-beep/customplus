// PURPOSE: Renders the firm profile's account fee, official sources, and comparison guide.
// INPUTS/OUTPUTS: Accepts a program and returns an account resources sidebar.
// DEPENDS ON: Next.js Image and Link, the local program type, Button, Icon, glass-surface, and the blog guide image.
// USED BY: The firm Overview, Firm Details, and Offers pages.
// NOTES: Missing policy URLs are skipped. The sticky sidebar accounts for the sitewide staff bar.

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/core/button";
import { Icon } from "@/components/ui/core/icon";
import type { FirmProgram } from "./[slug]/profile";

export function ProfileSidebar({ program }: { program: FirmProgram }) {
  const policies = [
    { label: "Program terms", url: program.termsUrl },
    { label: "Evaluation rules", url: program.rulesUrl },
    { label: "Payout policy", url: program.payoutUrl },
    { label: "Fee refund policy", url: program.feePolicyUrl },
  ];

  return (
    <aside aria-label="Account resources" className="min-w-0 space-y-4 lg:sticky lg:top-[calc(7rem_+_var(--staff-bar-height))]">
      <section aria-labelledby="program-cost" className="glass-surface space-y-3 rounded-ui p-4">
        <div className="flex items-center gap-2 text-muted">
          <Icon name="tag" />
          <h2 id="program-cost" className="text-sm font-medium tracking-normal">Challenge fee</h2>
        </div>
        <p className="text-[length:var(--text-h2)] font-semibold leading-tight text-accent tabular-nums">{program.fee}</p>
        <p className="text-sm font-medium">{program.plan} · {program.account}</p>
        <p className="text-xs text-muted">{program.billing}</p>
        <Button href={program.termsUrl} className="w-full">Official program terms</Button>
      </section>
      <section className="glass-surface overflow-hidden rounded-ui">
        <div className="border-b border-line px-4 py-3">
          <h2 className="text-base">Account resources</h2>
          <p className="mt-1 text-xs text-muted">{program.firm} · {program.account}</p>
        </div>
        <ul className="divide-y divide-line/70 px-4">
          {policies.map(({ label, url }) => url && (
            <li key={label}><a href={url} className="flex min-h-11 items-center justify-between gap-3 rounded-ui py-2 text-sm hover:text-accent">
              {label}<Icon className="-rotate-45 text-muted" />
            </a></li>
          ))}
        </ul>
      </section>
      <Link href="/blog/compare-prop-firm-programs" className="glass-surface group block overflow-hidden rounded-ui hover:border-accent/50">
        <div className="relative aspect-[3/1] overflow-hidden sm:aspect-[4/1] lg:aspect-[2.7/1]">
          <Image src="/images/blog/compare-programs.jpg" alt="" fill sizes="(min-width: 1024px) 336px, 100vw" className="object-cover object-center" />
        </div>
        <div className="flex items-center justify-between gap-4 p-4">
          <div>
            <p className="text-xs text-muted">customplus guide</p>
            <p className="mt-1 font-semibold group-hover:text-accent">How to compare firm programs</p>
          </div>
          <Icon className="text-accent" />
        </div>
      </Link>
    </aside>
  );
}
