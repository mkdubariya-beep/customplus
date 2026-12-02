// PURPOSE: Explains what customplus covers and how to start researching prop firms.
// INPUTS/OUTPUTS: Exports AboutPage and static metadata for the /about/ route.
// DEPENDS ON: Next.js Image and Link, the shared Button, Card and Icon, and the local comparison photo.
// USED BY: The footer's About link and direct navigation to /about/.
// NOTES: The introduction explains the offers, comparison, and news focus. Research links lead to the directory and guides.

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/core/button";
import { Card } from "@/components/ui/core/card";
import { Icon } from "@/components/ui/core/icon";

const description =
  "customplus brings prop firm offers, program comparisons, and trading news together. Check challenge costs, evaluation rules, and payout terms before choosing a program.";

const cover = {
  src: "/images/blog/compare-programs.jpg",
  alt: "A trader reviewing market charts on two laptops",
  width: 1440,
  height: 810,
};

const guides = [
  {
    title: "Program rules",
    description: "Compare plans with the same account size and evaluation format. Check profit targets, drawdown limits, and trading restrictions.",
    label: "Compare firm programs",
    href: "/blog/compare-prop-firm-programs",
    icon: "columns",
  },
  {
    title: "Challenge costs",
    description: "Look at the entry fee alongside what you could pay to renew, reset, or activate the account after passing.",
    label: "Compare challenge costs",
    href: "/blog/prop-firm-challenge-costs",
    icon: "tag",
  },
  {
    title: "Payout terms",
    description: "Check when you can request a withdrawal, whether there are qualifying days, and how much you can take out.",
    label: "Read the payout guide",
    href: "/blog/read-a-payout-policy",
    icon: "calendar",
  },
] as const;

export const metadata: Metadata = {
  title: "About",
  description,
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About customplus",
    description,
    url: "/about",
    images: [{ url: cover.src, alt: cover.alt, width: cover.width, height: cover.height }],
  },
};

export default function AboutPage() {
  return (
    <div className="page-container space-y-8 py-6 sm:space-y-10 sm:py-10">
      <header className="grid items-center gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10">
        <div className="min-w-0">
          <h1 className="text-[length:var(--text-display)] leading-tight">About customplus</h1>
          <p className="mt-3 max-w-md text-pretty text-[length:1rem] leading-6 text-muted">{description}</p>
          <p className="mt-3 max-w-md text-pretty text-muted">
            Whether you’re choosing your first challenge or reviewing a funded account, our guides
            help you identify the details worth checking with each firm.
          </p>
          <Button href="/prop-firms" className="mt-5">Explore prop firms</Button>
        </div>
        <Image
          {...cover}
          sizes="(min-width: 1432px) 748px, (min-width: 1024px) 55vw, 100vw"
          className="aspect-video w-full rounded-ui border border-line object-cover"
        />
      </header>

      <section aria-labelledby="about-research">
        <h2 id="about-research">What to compare</h2>
        <div className="mt-4 grid gap-[var(--layout-gap)] md:grid-cols-3">
          {guides.map(guide => (
            <Card key={guide.href} className="flex flex-col gap-2">
              <Icon name={guide.icon} className="mb-1 text-accent" />
              <h3>{guide.title}</h3>
              <p className="flex-1 text-muted">{guide.description}</p>
              <Link
                href={guide.href}
                className="mt-2 inline-flex min-h-9 items-center gap-2 self-start rounded-ui font-medium text-accent hover:text-white"
              >
                {guide.label}
                <Icon />
              </Link>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
