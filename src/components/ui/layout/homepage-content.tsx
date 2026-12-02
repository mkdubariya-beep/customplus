// PURPOSE: Switches Home between its featured content and existing trading topic views.
// INPUTS/OUTPUTS: Accepts the rendered Home content and uses the active section, filter, and sort state.
// DEPENDS ON: frame.tsx, core Button, Card, Icon, and SelectField, and styles/tw.ts.
// USED BY: src/app/page.tsx.
// NOTES: Home content is server-rendered. Topic views use local filters and shared glass surfaces for cards and the main callout.

"use client";

import { tw } from "@/styles/tw";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/core/button";
import { Icon } from "@/components/ui/core/icon";
import { Card } from "@/components/ui/core/card";
import { SelectField } from "@/components/ui/core/select-field";
import { homeSectionCopy, useSiteFrame } from "./frame";

const paths = [
  {
    number: "01",
    tone: "default",
    title: "Explore the offers",
    text: "See what catches your eye. Bring the details together and build a shortlist at your own pace.",
    section: "Offers",
    tag: "Discover something new",
  },
  {
    number: "02",
    tone: "accent",
    title: "Find your challenge",
    text: "Every trader has a different approach. Explore the formats and make room for a closer look.",
    section: "Challenges",
    tag: "Find your starting point",
  },
  {
    number: "03",
    tone: "alternate",
    title: "Look at the details",
    text: "Keep the fine print in view. Put the rules, trading conditions and payout information side by side.",
    section: "Prop Firm Rules",
    tag: "Get the full picture",
  },
] as const;

export function HeaderPageContent({ home }: { home: ReactNode }) {
  const { homeSection, navigate } = useSiteFrame();
  const [topic, setTopic] = useState("all");
  const [sort, setSort] = useState("recommended");
  if (homeSection === "Home") return home;

  const visible = paths.filter(path => topic === "all" || path.section === topic);
  if (sort !== "recommended") visible.sort((a, b) => (sort === "az" ? 1 : -1) * a.title.localeCompare(b.title));
  return (
    <div className={tw("page-container", s.siteContent)}>
      <div aria-live="polite">
        <h1>{homeSection}</h1>
        <p className={tw(s.siteDescription)}>{homeSectionCopy[homeSection]}</p>
      </div>
      {homeSection === "Education" && (
        <Button href="/blog" variant="outline" arrow={false} className="mt-4">Read the blog</Button>
      )}
      <div className={tw(s.scrollContent)}>
        <section
          className={tw(s.discoverySection)}
          aria-labelledby="discover-heading"
        >
          <div className={tw(s.contentSectionHeading)}>
            <div>
              <h2 id="discover-heading">
                Your next move,
                <br />
                <span>from every angle.</span>
              </h2>
            </div>
            <p>
              Less searching in circles. More space to compare, explore and decide
              what deserves a closer look.
            </p>
          </div>
          <div className={tw(s.discoveryControls)}>
            <p className={tw(s.discoveryCount)} role="status">{visible.length} {visible.length === 1 ? "topic" : "topics"}</p>
            <div className={tw(s.discoverySelectors)}>
              <div className={tw(s.discoveryField)}>
                <label htmlFor="tradeframe-topic">Show</label>
                <SelectField id="tradeframe-topic" label="Filter topics" value={topic} onValueChange={setTopic}
                  options={[{value:"all",label:"All topics"},{value:"Offers",label:"Offers"},{value:"Challenges",label:"Challenges"},{value:"Prop Firm Rules",label:"Rules"}]} />
              </div>
              <div className={tw(`${s.discoveryField} ${s.sortField}`)}>
                <label htmlFor="tradeframe-sort">Sort by</label>
                <SelectField id="tradeframe-sort" value={sort} onValueChange={setSort} variant="sort"
                  options={[{value:"recommended",label:"Recommended"},{value:"az",label:"Name: A–Z"},{value:"za",label:"Name: Z–A"}]} />
              </div>
            </div>
          </div>
          <div className={tw(s.discoveryGrid)}>
            {visible.map((path) => (
              <Card key={path.section} tone={path.tone} className={s.discoveryCard}>
                <div className={tw(s.discoveryCardTop)}>
                  <span>{path.number} / Explore</span>
                </div>
                <span className={tw(s.contentTag)}>{path.tag}</span>
                <h3>{path.title}</h3>
                <p>{path.text}</p>
                <button onClick={() => navigate(path.section)}>
                  {path.section}
                  <Icon />
                </button>
              </Card>
            ))}
          </div>
        </section>

        <section className={tw(s.compareSpotlight)} aria-labelledby="compare-heading">
          <div>
            <h2 id="compare-heading">
              The small details.
              <br />
              The bigger picture.
            </h2>
            <p>
              A useful comparison brings the essentials into one place. Start with
              the overview, then take your time with the details.
            </p>
            <button onClick={() => navigate("Challenges")}>
              Explore challenges <Icon />
            </button>
          </div>
          <div className={tw(s.compareGraphic)} aria-label="Comparison topics">
            {[
              {
                title: "The challenge",
                label: "Find your starting point",
                number: "01",
              },
              {
                title: "The rules",
                label: "Know what to look for",
                number: "02",
              },
              {
                title: "The experience",
                label: "See another perspective",
                number: "03",
              },
            ].map((item) => (
              <div key={item.number}>
                <span>{item.number}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.label}</p>
                </div>
                <Icon name="check" />
              </div>
            ))}
          </div>
        </section>

        <section className={tw(s.detailSection)} aria-labelledby="detail-heading">
          <div className={tw(s.contentSectionHeading)}>
            <div>
              <h2 id="detail-heading">
                A closer look
                <br />
                <span>changes the picture.</span>
              </h2>
            </div>
          </div>
          <div className={tw(s.detailGrid)}>
            {[
              {
                title: "Rules & conditions",
                text: "Give the trading rules their own moment. Explore the conditions behind the headline and keep the details close to hand.",
                section: "Prop Firm Rules",
              },
              {
                title: "Trading tools",
                text: "Bring a little structure to your research. Explore tools that help organize the next question you want to ask.",
                section: "Trading Tools",
              },
              {
                title: "Another point of view",
                text: "A different perspective can add useful context. Browse the reviews section as part of your exploration.",
                section: "Reviews",
              },
              {
                title: "Your own shortlist",
                text: "Make room for the options that interest you. Keep your favorites together while you take a closer look.",
                section: "Favorite Firms",
              },
            ].map((item, index) => (
              <article key={item.title}>
                <span>0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <button onClick={() => navigate(item.section)}>
                  Explore <Icon />
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className={tw(s.scrollBanner)}>
          <div>
            <h2>
              More clarity.
              <br />
              Your next possibility.
            </h2>
          </div>
          <div>
            <p>Start exploring the details that matter to you.</p>
            <button onClick={() => navigate("Offers")}>
              Explore the offers <Icon />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

const s = {
  scrollContent: [
    "fp-header-scrollContent",
    String.raw`mt-8 [&_button_>_svg]:w-[17px] [&_button_>_svg]:h-[17px]`,
  ].join(" "),
  discoverySection: "fp-header-discoverySection",
  contentSectionHeading: [
    "fp-header-contentSectionHeading",
    String.raw`flex justify-between mb-5 gap-6 [@media(width>640px)]:items-end [@media(width<=640px)]:items-start`,
    String.raw`[@media(width<=640px)]:flex-col [&_h2]:tracking-[-0.045em] [&_h2]:text-[length:var(--text-h2)] [&_h2]:leading-[1.33]`,
    String.raw`[@media(width>640px)]:[&_>_p]:max-w-[300px] [&_>_p]:[color:#b3aea8] [&_>_p]:text-[length:var(--text-body)]`,
    String.raw`[&_>_p]:leading-[var(--line-body)] [@media(width<=640px)]:[&_>_p]:max-w-[360px] [&_h2_span]:text-accent`,
  ].join(" "),
  discoveryControls: [
    "fp-header-discoveryControls",
    String.raw`flex items-end justify-between flex-wrap mb-5 gap-4`,
  ].join(" "),
  discoveryCount: [
    "fp-header-discoveryCount",
    String.raw`[color:#b3aea8] text-[length:var(--text-small)]`,
  ].join(" "),
  discoverySelectors: [
    "fp-header-discoverySelectors",
    String.raw`[@media(width>639px)]:flex items-end min-w-0 gap-3 [@media(width<=639px)]:w-full [@media(width<=639px)]:grid`,
    String.raw`[@media(width<=639px)]:[grid-template-columns:repeat(2,_minmax(0,_1fr))]`,
  ].join(" "),
  discoveryField: [
    "fp-header-discoveryField",
    String.raw`grid min-w-0 gap-1.5 [&_label]:[color:#b3aea8] [&_label]:text-[length:var(--text-small)] [&_>_button]:w-full`,
    String.raw`[@media(width>639px)]:[&_>_button]:min-w-[156px] [@media(width<=639px)]:[&_>_button]:min-w-0`,
  ].join(" "),
  sortField: [
    "fp-header-sortField",
    String.raw`[@media(width>639px)]:flex [@media(width>639px)]:gap-2.5 items-center [@media(width<=639px)]:grid`,
    String.raw`[@media(width<=639px)]:gap-1.5 [&_label]:whitespace-nowrap [&_label]:text-[length:var(--text-body)]`,
    String.raw`[&_label]:leading-[var(--line-body)]`,
  ].join(" "),
  discoveryGrid: [
    "fp-header-discoveryGrid",
    String.raw`grid gap-[var(--layout-gap)] [@media(width>640px)]:[grid-template-columns:repeat(3,_minmax(0,_1fr))]`,
    String.raw`[@media(width<=640px)]:[grid-template-columns:1fr]`,
  ].join(" "),
  discoveryCard: [
    "fp-header-discoveryCard",
    String.raw`flex flex-col items-start min-h-[220px] [&_h3]:tracking-[-0.035em]`,
    String.raw`[&_h3]:text-[length:var(--text-h3)] [&_h3]:leading-[1.3] [&_h3]:mb-3 [&_>_p]:opacity-[0.8]`,
    String.raw`[&_>_p]:text-[length:var(--text-body)] [&_>_p]:leading-[var(--line-body)] [&_>_p]:mb-4 [&_>_button]:inline-flex`,
    String.raw`[&_>_button]:items-center [&_>_button]:justify-between [&_>_button]:bg-transparent`,
    String.raw`[&_>_button]:[border-right-width:0] [&_>_button]:[border-right-style:none]`,
    String.raw`[&_>_button]:[border-right-color:currentColor] [&_>_button]:[border-bottom-width:0]`,
    String.raw`[&_>_button]:[border-bottom-style:none] [&_>_button]:[border-bottom-color:currentColor]`,
    String.raw`[&_>_button]:[border-left-width:0] [&_>_button]:[border-left-style:none]`,
    String.raw`[&_>_button]:[border-left-color:currentColor] [&_>_button]:[color:inherit]`,
    String.raw`[&_>_button]:[transition:opacity_var(--duration-action)_var(--ease-action)] [&_>_button]:w-full`,
    String.raw`[&_>_button]:border-t [&_>_button]:border-solid [&_>_button]:border-t-line`,
    String.raw`[&_>_button]:mt-auto [&_>_button]:min-h-[var(--control-height)] [&_>_button]:text-[length:var(--text-body)]`,
    String.raw`[&_>_button]:leading-[var(--line-body)] [&_>_button]:px-0 [&_>_button]:py-[7px]`,
    String.raw`[&_>_button]:gap-[var(--control-gap)] [&[data-card-tone="accent"]_>_button]:border-t-ink/20`,
    String.raw`[&_>_button:hover]:opacity-[var(--opacity-action-hover)]`,
  ].join(" "),
  discoveryCardTop: [
    "fp-header-discoveryCardTop",
    String.raw`flex items-center justify-between w-full uppercase tracking-[0.07em] text-[length:var(--text-small)]`,
    String.raw`leading-[var(--line-small)] mb-3`,
  ].join(" "),
  contentTag: [
    "fp-header-contentTag",
    String.raw`text-[length:var(--text-small)] leading-[var(--line-small)] mb-3 px-2 py-0.5 rounded-ui border`,
    String.raw`border-solid border-[color:currentColor]`,
  ].join(" "),
  compareSpotlight: [
    "fp-header-compareSpotlight",
    String.raw`glass-surface grid items-center [color:#f6efe5] p-[var(--panel-padding)] mx-0 my-[var(--section-gap)]`,
    String.raw`rounded-ui gap-6`,
    String.raw`[@media(width>640px)]:[grid-template-columns:1fr_1fr] [@media(width<=640px)]:[grid-template-columns:1fr]`,
    String.raw`[&_button]:inline-flex [&_button]:items-center [&_button]:justify-between [&_button]:bg-transparent`,
    String.raw`[&_button]:[border-top-width:0] [&_button]:[border-top-style:none] [&_button]:[border-top-color:currentColor]`,
    String.raw`[&_button]:[border-right-width:0] [&_button]:[border-right-style:none] [&_button]:[border-right-color:currentColor]`,
    String.raw`[&_button]:[border-left-width:0] [&_button]:[border-left-style:none] [&_button]:[border-left-color:currentColor]`,
    String.raw`[&_button]:[transition:opacity_var(--duration-action)_var(--ease-action)] [&_button]:[border-bottom-width:1px]`,
    String.raw`[&_button]:[border-bottom-style:solid] [&_button]:[border-bottom-color:var(--color-accent)] [&_button]:text-accent`,
    String.raw`[&_button]:min-h-[var(--control-height)] [&_button]:text-[length:var(--text-body)]`,
    String.raw`[&_button]:leading-[var(--line-body)] [&_button]:mt-4 [&_button]:px-0 [&_button]:py-[7px]`,
    String.raw`[&_button]:gap-[var(--control-gap)] [&_h2]:tracking-[-0.045em] [&_h2]:text-[length:var(--text-h2)]`,
    String.raw`[&_h2]:leading-[1.33] [&_h2]:mb-4 [&_button:hover]:opacity-[var(--opacity-action-hover)]`,
    String.raw`[&_>_div_>_p]:max-w-[380px] [&_>_div_>_p]:[color:#b3aea8]`,
    String.raw`[&_>_div_>_p]:text-[length:var(--text-body)] [&_>_div_>_p]:leading-[var(--line-body)]`,
  ].join(" "),
  compareGraphic: [
    "fp-header-compareGraphic",
    String.raw`flex flex-col gap-3 [&_>_div]:flex [&_>_div]:items-center [&_>_div]:bg-surface-raised [&_>_div]:p-4`,
    String.raw`[&_>_div]:rounded-ui [&_>_div]:border [&_>_div]:border-solid [&_>_div]:border-line`,
    String.raw`[&_>_div]:gap-3 [&_h3]:tracking-[-0.035em] [&_h3]:mb-1 [&_h3]:text-[length:18px] [&_h3]:leading-[24px]`,
    String.raw`[&_p]:[color:#b3aea8] [&_p]:text-[length:var(--text-small)] [&_p]:leading-[var(--line-small)]`,
    String.raw`[&_>_div_>_span]:[align-self:flex-start] [&_>_div_>_span]:text-accent`,
    String.raw`[&_>_div_>_span]:text-[length:var(--text-small)] [&_>_div_>_span]:leading-[var(--line-small)]`,
    String.raw`[&_>_div_>_svg]:w-[19px] [&_>_div_>_svg]:h-[19px] [&_>_div_>_svg]:ml-auto`,
    String.raw`[&_>_div:nth-child(2)]:[background:var(--gradient-accent)] [&_>_div:nth-child(2)]:text-ink`,
    String.raw`[&_>_div:nth-child(2)]:border-[color:var(--color-accent-end)]`,
    String.raw`[@media(width>640px)]:[&_>_div:nth-child(2)]:[transform:translateX(12px)]`,
    String.raw`[@media(width<=640px)]:[&_>_div:nth-child(2)]:[transform:none] [&_>_div:nth-child(2)_>_span]:text-ink`,
    String.raw`[&_>_div:nth-child(2)_p]:text-ink`,
  ].join(" "),
  detailSection: "fp-header-detailSection",
  detailGrid: [
    "fp-header-detailGrid",
    String.raw`grid mt-6 gap-6 [@media(width>900px)]:[grid-template-columns:repeat(4,_minmax(0,_1fr))]`,
    String.raw`[@media(360px<width<=900px)]:[grid-template-columns:repeat(2,_minmax(0,_1fr))]`,
    String.raw`[@media(width<=360px)]:[grid-template-columns:1fr] [&_button]:inline-flex [&_button]:items-center`,
    String.raw`[&_button]:justify-between [&_button]:bg-transparent`,
    String.raw`[&_button]:[transition:opacity_var(--duration-action)_var(--ease-action)] [&_button]:mt-auto [&_button]:text-accent`,
    String.raw`[&_button]:min-h-[var(--control-height)] [&_button]:text-[length:var(--text-body)]`,
    String.raw`[&_button]:leading-[var(--line-body)] [&_button]:px-0 [&_button]:py-[7px] [&_button]:border-0 [&_button]:border-none`,
    String.raw`[&_button]:border-[color:currentColor] [&_button]:gap-[var(--control-gap)] [&_article]:pt-5`,
    String.raw`[&_article]:border-t [&_article]:border-solid [&_article]:border-t-line`,
    String.raw`[&_article]:flex [&_article]:flex-col [&_article]:items-start [&_h3]:tracking-[-0.035em]`,
    String.raw`[&_h3]:text-[length:var(--text-h3)] [&_h3]:leading-[1.3] [&_h3]:mb-3 [&_p]:[color:#b3aea8]`,
    String.raw`[&_p]:text-[length:var(--text-body)] [&_p]:leading-[var(--line-body)] [&_p]:mb-4 [&_article_>_span]:text-accent`,
    String.raw`[&_article_>_span]:mb-3 [&_article_>_span]:text-[length:var(--text-small)]`,
    String.raw`[&_article_>_span]:leading-[var(--line-small)] [&_button:hover]:opacity-[var(--opacity-action-hover)]`,
  ].join(" "),
  scrollBanner: [
    "fp-header-scrollBanner",
    String.raw`flex justify-between text-ink [background:var(--gradient-accent)] mt-[var(--section-gap)]`,
    String.raw`p-[var(--panel-padding)] rounded-ui gap-6 [@media(width>640px)]:items-end`,
    String.raw`[@media(width<=640px)]:items-start [@media(width<=640px)]:flex-col [&_button]:inline-flex [&_button]:items-center`,
    String.raw`[&_button]:justify-between [&_button]:bg-transparent [&_button]:[border-top-width:0]`,
    String.raw`[&_button]:[border-top-style:none] [&_button]:[border-top-color:currentColor] [&_button]:[border-right-width:0]`,
    String.raw`[&_button]:[border-right-style:none] [&_button]:[border-right-color:currentColor] [&_button]:[border-left-width:0]`,
    String.raw`[&_button]:[border-left-style:none] [&_button]:[border-left-color:currentColor] [&_button]:[color:inherit]`,
    String.raw`[&_button]:[transition:opacity_var(--duration-action)_var(--ease-action)] [&_button]:[border-bottom-width:1px]`,
    String.raw`[&_button]:[border-bottom-style:solid] [&_button]:border-b-ink [&_button]:mt-4.5`,
    String.raw`[&_button]:min-h-[var(--control-height)] [&_button]:text-[length:var(--text-body)]`,
    String.raw`[&_button]:leading-[var(--line-body)] [&_button]:px-0 [&_button]:py-[7px] [&_button]:gap-[var(--control-gap)]`,
    String.raw`[&_h2]:tracking-[-0.05em] [&_h2]:text-[length:var(--text-h2)] [&_h2]:leading-[1.33]`,
    String.raw`[&_button:hover]:opacity-[var(--opacity-action-hover)] [&_>_div:last-child_>_p]:max-w-[230px]`,
    String.raw`[&_>_div:last-child_>_p]:text-[length:var(--text-body)] [&_>_div:last-child_>_p]:leading-[var(--line-body)]`,
  ].join(" "),
  siteContent: [
    "fp-header-siteContent",
    String.raw`my-0 [@media(width>767px)]:pt-8`,
    String.raw`[@media(width>767px)]:pb-10 [@media(width<=767px)]:pt-6 [@media(width<=767px)]:pb-8 [&_h1]:tracking-[-0.045em]`,
    String.raw`[&_h1]:text-[length:var(--text-h1)] [&_h1]:leading-[1.25] [&_h1]:mx-0 [&_h1]:my-3`,
  ].join(" "),
  siteDescription: [
    "fp-header-siteDescription",
    String.raw`[color:#b3aea8] max-w-[560px] text-[length:var(--text-body)] leading-[var(--line-body)]`,
  ].join(" "),
} as const;
