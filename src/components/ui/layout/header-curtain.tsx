// PURPOSE: Render click-open desktop navigation and supply the panel links and cards shared with mobile.
// INPUTS/OUTPUTS: Catalog profiles produce panel data. The active section and open value control desktop navigation.
// DEPENDS ON: Radix NavigationMenu, Next.js Link, Card, Icon, Tag, and curtain motion in globals.css.
// USED BY: SiteHeader.
// NOTES: Pointer movement does not open or close desktop panels. Radix handles keyboard and outside dismissal.
"use client";

import Link from "next/link";
import { NavigationMenu } from "radix-ui";
import type { ComponentProps, PointerEvent, ReactNode } from "react";
import { Card } from "@/components/ui/core/card";
import { Icon } from "@/components/ui/core/icon";
import { Tag } from "@/components/ui/core/tag";

export const primaryNavigation = [
  { label: "Prop firms", panel: true },
  { label: "Compare", href: "/compare" },
  { label: "Offers", href: "/offers" },
  { label: "News", href: "/blog" },
  { label: "Giveaways", panel: true },
] as const;

export type HeaderPanelLabel = Extract<(typeof primaryNavigation)[number], { panel: true }>["label"];

export function isHeaderPanel(label: string | null): label is HeaderPanelLabel {
  return primaryNavigation.some(item => "panel" in item && item.label === label);
}

export function isHeaderSectionActive(label: string, section: string) {
  return label === section || (label === "Giveaways" && section === "Funded account giveaway");
}

type CurtainLinkItem = { label: string; href: string; description?: string };
type FirmProfileLink = { slug: string; name: string };
type CurtainFeatureData = { label: string; title: string; href: string; action: string; description: string; giveaway?: boolean };
type HeaderPanel = {
  groups: { title: string; items: CurtainLinkItem[] }[];
  feature: CurtainFeatureData;
};
type HeaderPanels = Record<HeaderPanelLabel, HeaderPanel>;

const topicHref = (section: string) => `/?section=${encodeURIComponent(section)}`;
const curtainGrid = "grid gap-5 px-6 py-6 xl:gap-7 xl:px-8 xl:py-7 [@media(height<=440px)]:py-2";
const giveawayBadge = "min-h-5 gap-1.5 rounded-full border-emerald-400/25! bg-emerald-400/15 px-2.5 text-[length:10px] leading-4 font-semibold text-emerald-300 uppercase";

const markets: CurtainLinkItem[] = [
  { label: "Forex & CFDs", href: "/prop-firms?market=Forex%20%26%20CFDs", description: "Browse currency and CFD programs." },
  { label: "Futures", href: "/prop-firms?market=Futures", description: "Browse funded futures programs." },
  { label: "Browse all firms", href: "/prop-firms", description: "Search by market and evaluation type." },
];

const research: CurtainLinkItem[] = [
  { label: "Compare prop firms", href: "/compare", description: "Compare fees, rules, and payout terms." },
  { label: "Prop firm payouts", href: topicHref("Prop firm payouts"), description: "Explore how firms handle trader payouts." },
  { label: "Trading rules", href: topicHref("Prop Firm Rules"), description: "Understand the conditions before you trade." },
];

const giveaways: CurtainLinkItem[] = [
  { label: "Giveaways overview", href: topicHref("Giveaways"), description: "Explore funded account opportunities." },
  { label: "Trading community", href: topicHref("Community"), description: "Explore the customplus community section." },
];

const resources: CurtainLinkItem[] = [
  { label: "News & guides", href: "/blog", description: "Read updates and prop firm guides." },
  { label: "Compare prop firms", href: "/compare", description: "Compare evaluation plans side by side." },
  { label: "Challenge offers", href: "/offers", description: "Check published prices and discount availability." },
];

export function getHeaderPanels(firms: FirmProfileLink[]): HeaderPanels {
  return {
    "Prop firms": {
      groups: [
        { title: "By market", items: markets },
        { title: "Research", items: research },
        { title: "Firm profiles", items: firms.map(({ slug, name }) => ({ label: name, href: `/prop-firms/${slug}` })) },
      ],
      feature: {
        label: "Offers",
        title: "Compare challenge prices",
        href: "/offers",
        action: "View offers",
        description: "Browse evaluation fees and check discount code availability.",
      },
    },
    Giveaways: {
      groups: [
        { title: "Explore", items: giveaways },
        { title: "Resources", items: resources },
      ],
      feature: {
        label: "Giveaways",
        title: "Funded account giveaways",
        href: topicHref("Funded account giveaway"),
        action: "Explore giveaways",
        description: "Explore funded account opportunities and related research.",
        giveaway: true,
      },
    },
  };
}

function keepPanelOnPointerMove(event: PointerEvent) {
  event.preventDefault();
}

export function HeaderCurtain({ panels, section, open, onOpenChange, className, triggerClassName }: {
  panels: HeaderPanels;
  section: string;
  open: string;
  onOpenChange: (open: string) => void;
  className: string;
  triggerClassName: string;
}) {
  return (
    <NavigationMenu.Root aria-label="Primary navigation" className={className}
      value={open} onValueChange={onOpenChange}>
      <NavigationMenu.List className="flex items-center gap-3.5 [@container_headerpreview_(width>1100px)]:gap-5.5">
        {primaryNavigation.map(item => {
          if ("href" in item) {
            const { label, href } = item;
            return (
              <NavigationMenu.Item key={label}>
                <NavigationMenu.Link active={section === label} asChild>
                  <Link href={href} className={triggerClassName}>{label}</Link>
                </NavigationMenu.Link>
              </NavigationMenu.Item>
            );
          }
          const { label } = item;
          return (
            <CurtainItem key={label} label={label} active={isHeaderSectionActive(label, section)} triggerClassName={triggerClassName}>
              <div className={`${curtainGrid} ${label === "Prop firms" ? "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.75fr)_minmax(0,1.25fr)]" : "grid-cols-3"}`}>
                <HeaderPanelContent panel={panels[label]} />
              </div>
            </CurtainItem>
          );
        })}
      </NavigationMenu.List>
      <div className="absolute top-full left-1/2 w-[min(100cqw,var(--content-width))] -translate-x-1/2 overflow-clip">
        <NavigationMenu.Viewport data-curtain-viewport className="overlay-panel w-full bg-ink"
          onPointerLeave={keepPanelOnPointerMove} />
      </div>
    </NavigationMenu.Root>
  );
}

function CurtainItem({ label, active, triggerClassName, children }: {
  label: string;
  active: boolean;
  triggerClassName: string;
  children: ReactNode;
}) {
  return (
    <NavigationMenu.Item value={label}>
      <NavigationMenu.Trigger data-current={active || undefined} className={`${triggerClassName} data-[current]:text-accent`}
        onPointerMove={keepPanelOnPointerMove} onPointerLeave={keepPanelOnPointerMove}>
        {label}<Icon name="down" />
      </NavigationMenu.Trigger>
      <NavigationMenu.Content className="w-full" role="region" aria-label={label}
        onPointerLeave={keepPanelOnPointerMove}>{children}</NavigationMenu.Content>
    </NavigationMenu.Item>
  );
}

export function HeaderPanelContent({ panel, onNavigate }: { panel: HeaderPanel; onNavigate?: () => void }) {
  return (
    <>
      {panel.groups.map(group => <CurtainGroup key={group.title} {...group} onNavigate={onNavigate} />)}
      <CurtainFeature {...panel.feature} onNavigate={onNavigate} />
    </>
  );
}

function PanelLink({ onNavigate, ...props }: ComponentProps<typeof Link>) {
  const link = <Link {...props} onNavigate={onNavigate} />;
  return onNavigate ? link : <NavigationMenu.Link asChild>{link}</NavigationMenu.Link>;
}

function CurtainGroup({ title, items, onNavigate }: HeaderPanel["groups"][number] & { onNavigate?: () => void }) {
  return (
    <div className="min-w-0">
      <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted [@media(height<=440px)]:mb-2">{title}</p>
      <ul className="grid gap-2 [@media(height<=440px)]:gap-1">
        {items.map(({ label, href, description }) => (
          <li key={href}>
            <PanelLink href={href} onNavigate={onNavigate} className={description
              ? "block rounded-ui border border-line bg-cream/[0.025] px-3 py-2.5 hover:border-accent/30 hover:bg-cream/5 [@media(height<=440px)]:py-1"
              : "flex min-h-8 items-center gap-1.5 rounded-ui text-cream hover:text-accent"}>
              <span className="font-medium">{label}</span>
              {description ? <span className="mt-0.5 block text-xs leading-4 text-muted">{description}</span> : <Icon />}
            </PanelLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CurtainFeature({ label, title, href, action, description, giveaway = false, onNavigate }: CurtainFeatureData & { onNavigate?: () => void }) {
  return (
    <Card tone="glow" className={`flex flex-col items-start${giveaway ? "" : " gap-2"}`}>
      <Tag className={giveaway ? giveawayBadge : "text-accent"}>
        {giveaway && <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse" />}
        {label}
      </Tag>
      <p className={giveaway ? "mt-3 text-lg leading-6 font-semibold" : "text-[length:var(--text-h3)] font-semibold"}>{title}</p>
      <p className={giveaway ? "mt-1.5 mb-5 text-xs leading-relaxed text-zinc-300" : "mb-3 text-sm leading-5 text-muted"}>{description}</p>
      <PanelLink href={href} onNavigate={onNavigate}
        className="mt-auto inline-flex min-h-9 items-center gap-2 rounded-ui px-3 py-1.5 font-medium text-ink [background:var(--gradient-accent)] hover:opacity-90">
        {action}<Icon />
      </PanelLink>
    </Card>
  );
}
