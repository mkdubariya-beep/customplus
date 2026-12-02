// PURPOSE: Renders the typography specimens and interactive component reference.
// INPUTS/OUTPUTS: Exports ComponentGuide. Accepts no props and renders the guide sections and section index.
// DEPENDS ON: React, core UI components including SectionIndex, frame.tsx, and theme tokens.
// USED BY: src/app/components/page.tsx.
// NOTES: The specimens show the site's glass and Mint Sky cards. Example state stays in the guide.

"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Alert } from "@/components/ui/core/alert";
import { Breadcrumbs } from "@/components/ui/core/breadcrumbs";
import { Button } from "@/components/ui/core/button";
import { Card } from "@/components/ui/core/card";
import { CheckboxField } from "@/components/ui/core/checkbox";
import { DateTimePicker } from "@/components/ui/core/date-time-picker";
import { Drawer } from "@/components/ui/core/drawer";
import { FAQ } from "@/components/ui/core/faq";
import { FilterGroup } from "@/components/ui/core/filter-group";
import { Icon } from "@/components/ui/core/icon";
import { Modal } from "@/components/ui/core/modal";
import { Pagination } from "@/components/ui/core/pagination";
import { PartnerBanner } from "@/components/ui/core/partner-banner";
import { Popover } from "@/components/ui/core/popover";
import { RadioButton } from "@/components/ui/core/radio-button";
import { SectionIndex } from "@/components/ui/core/section-index";
import { SelectField } from "@/components/ui/core/select-field";
import { Tag } from "@/components/ui/core/tag";
import { TextField } from "@/components/ui/core/text";
import { Toast } from "@/components/ui/core/toast";
import { siteNavigationItems } from "./frame";

const sections = {
  typography: "Typography",
  actions: "Actions & icons",
  fields: "Form controls",
  feedback: "Feedback",
  overlays: "Overlays",
  content: "Content",
  navigation: "Navigation & layout",
};
const sectionLinks = Object.entries(sections).map(([id, label]) => ({ id, label }));

const sectionHeading = "mb-3 text-[length:var(--text-h3)] font-semibold";
const small = "text-[length:var(--text-small)] leading-[var(--line-small)]";
const example = "min-w-0 rounded-ui border border-line p-[var(--card-padding)]";
const exampleGrid = "grid min-w-0 gap-[var(--layout-gap)] md:grid-cols-2";

function GuideSection({ id, children }: { id: keyof typeof sections; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={id + "-heading"} className="min-w-0">
      <h2 id={id + "-heading"} className="mb-5">{sections[id]}</h2>
      {children}
    </section>
  );
}

const faces = [
  { value: "regular", label: "Regular · 400", className: "font-normal" },
  { value: "medium", label: "Medium · 500", className: "font-medium" },
  { value: "italic", label: "Medium italic · 500", className: "font-medium italic" },
  { value: "semibold", label: "Semibold · 600", className: "font-semibold" },
];

const typeScale = [
  ["Display", "Compare with clarity.", "32–40 px", "1.25", "text-[length:var(--text-display)] leading-[1.25] font-semibold tracking-[-0.035em]"],
  ["Heading 1", "Your shortlist", "28–32 px", "1.25", "text-[length:var(--text-h1)] leading-[1.25] font-semibold tracking-[-0.035em]"],
  ["Heading 2", "Account overview", "22–24 px", "1.33", "text-[length:var(--text-h2)] leading-[1.33] font-semibold tracking-[-0.035em]"],
  ["Heading 3", "Evaluation rules", "18–20 px", "1.3", "text-[length:var(--text-h3)] leading-[1.3] font-semibold tracking-[-0.035em]"],
  ["Lead", "Keep the details in view.", "16 px", "24 px", "text-[length:16px] leading-6"],
  ["Body", "Save a firm to compare its account rules.", "14 px", "22 px", "text-[length:var(--text-body)] leading-[var(--line-body)]"],
  ["Small", "Updated yesterday", "12 px", "18 px", "text-[length:var(--text-small)] leading-[var(--line-small)]"],
  ["Label", "Account type", "12 px", "18 px", "text-[length:var(--text-label)] leading-[var(--line-small)] font-medium"],
];

function Typography() {
  const [selectedFace, setSelectedFace] = useState("regular");
  const face = faces.find(option => option.value === selectedFace) ?? faces[0];

  return (
    <GuideSection id="typography">
      <figure className="grid overflow-hidden rounded-ui border border-line bg-surface text-cream sm:grid-cols-[minmax(10rem,30%)_1fr]">
        <div aria-hidden="true" className="relative isolate grid min-h-28 place-items-center overflow-hidden [background:var(--gradient-accent)] text-ink sm:min-h-48">
          <span className="absolute inset-x-0 top-[28%] border-t border-ink/20" />
          <span className="absolute inset-x-0 bottom-[27%] border-t border-ink/30" />
          <span className="absolute inset-y-0 start-[19%] border-s border-ink/15" />
          <span className={"relative select-none pe-2 text-[4.75rem] leading-none tracking-[-0.085em] sm:text-[6.25rem] " + face.className}>Aa</span>
        </div>
        <figcaption className="flex min-w-0 flex-col justify-between gap-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
            <span className="text-[length:var(--text-h2)] leading-tight font-semibold tracking-[-0.035em]">DM Sans</span>
            <SelectField id="guide-type-style" label="Specimen font style" value={selectedFace} onValueChange={setSelectedFace} options={faces} />
          </div>
          <div role="group" aria-label="Typeface specimen" className={"min-w-0 break-all text-[length:var(--text-h3)] leading-[1.5] tracking-wide " + face.className}>
            <p>ABCDEFGHIJKLMNOPQRSTUVWXYZ</p>
            <p>abcdefghijklmnopqrstuvwxyz</p>
            <p className="text-accent-start">0123456789 &amp; @ %</p>
          </div>
        </figcaption>
      </figure>
      <div className="mt-6">
        <div aria-hidden="true" className={"grid grid-cols-[1fr_auto] gap-4 border-b border-line pb-2 text-muted sm:grid-cols-[6rem_minmax(0,1fr)_8rem] " + small}>
          <span>Role</span><span className="hidden sm:block">Specimen</span><span className="text-end">Size / line height</span>
        </div>
        <dl>
          {typeScale.map(([role, sample, size, line, style]) => (
            <div key={role} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1 border-b border-line py-3 sm:grid-cols-[6rem_minmax(0,1fr)_8rem]">
              <dt className={small + " font-medium text-muted"}>{role}</dt>
              <dd className={"col-span-full row-start-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1 " + style}>{sample}</dd>
              <dd className={small + " col-start-2 row-start-1 text-end whitespace-nowrap text-muted tabular-nums sm:col-start-3"}>
                <span className="sr-only">Size </span>{size}<span aria-hidden="true"> / </span><span className="sr-only">, line height </span>{line}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </GuideSection>
  );
}

const iconNames = ["arrow", "left", "down", "search", "menu", "close", "plus", "check", "calendar"] as const;

function Actions() {
  return (
    <GuideSection id="actions">
      <div className={example}>
        <h3 className={sectionHeading}>Button</h3>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
          <div className="grid justify-items-start gap-2"><span className={small + " text-muted"}>Primary</span><Button href="#fields" arrow={false}>Try form controls</Button></div>
          <div className="grid justify-items-start gap-2"><span className={small + " text-muted"}>Outline</span><Button href="#overlays" variant="outline" arrow={false}>View overlays</Button></div>
          <div className="grid justify-items-start gap-2"><span className={small + " text-muted"}>Text</span><Button href="#typography" variant="text" arrow={false}>View typography</Button></div>
          <div className="grid justify-items-start gap-2"><span className={small + " text-muted"}>Disabled</span><Button disabled>Unavailable</Button></div>
        </div>
      </div>
      <div className={example + " mt-5"}>
        <h3 className={sectionHeading}>Icon</h3>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(3.5rem,1fr))] gap-x-2 gap-y-4">
          {iconNames.map(name => (
            <li key={name} className="flex flex-col items-center gap-1.5 py-2">
              <Icon name={name} /><span className={small + " capitalize text-muted"}>{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </GuideSection>
  );
}

function FormControls() {
  const [list, setList] = useState("shortlist");
  const fieldLabel = "mb-2 block font-medium";
  return (
    <GuideSection id="fields">
      <div className={example + " grid items-start gap-x-6 gap-y-5 md:grid-cols-2"}>
        <div>
          <label className={fieldLabel} htmlFor="guide-list-name">Text field</label>
          <TextField id="guide-list-name" placeholder="Name your shortlist" />
        </div>
        <div>
          <label className={fieldLabel} htmlFor="guide-list">Select field</label>
          <SelectField id="guide-list" label="Select field" value={list} onValueChange={setList}
            options={[{ value: "shortlist", label: "My shortlist" }, { value: "later", label: "Review later" }, { value: "archived", label: "Archived" }]} />
        </div>
        <div>
          <label className={fieldLabel} htmlFor="guide-notes">Text area</label>
          <TextField id="guide-notes" multiline placeholder="Add a comparison note…" />
        </div>
        <DateTimePicker id="guide-review-at" label="Date & time picker" />
        <div className="grid justify-items-start gap-1.5">
          <span className="font-medium">Checkbox</span>
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2.5" htmlFor="guide-archived">
            <CheckboxField id="guide-archived" /> Include archived lists
          </label>
        </div>
        <RadioButton label="Radio button" name="guide-review-frequency" orientation="horizontal" defaultValue="weekly"
          options={[{ value: "weekly", label: "Weekly" }, { value: "monthly", label: "Monthly" }]} />
      </div>
    </GuideSection>
  );
}

const alertExamples = {
  info: ["Information", "Your next review is scheduled."],
  success: ["Success", "Your shortlist is up to date."],
  warning: ["Warning", "One account rule needs a review."],
  error: ["Error", "Choose a date before continuing."],
};

function Feedback() {
  const [tone, setTone] = useState<keyof typeof alertExamples>("info");
  const [visible, setVisible] = useState(true);
  const [notification, setNotification] = useState(0);
  return (
    <GuideSection id="feedback">
      <div className={exampleGrid}>
        <div className={example}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3>Alert / banner</h3>
            <SelectField id="guide-alert-tone" label="Alert tone" value={tone}
              onValueChange={value => {
                if (Object.hasOwn(alertExamples, value)) {
                  setTone(value as keyof typeof alertExamples);
                  setVisible(true);
                }
              }}
              options={Object.entries(alertExamples).map(([value, [label]]) => ({ value, label }))} />
          </div>
          {visible ? <Alert tone={tone} title={alertExamples[tone][0]} onDismiss={() => setVisible(false)}>{alertExamples[tone][1]}</Alert>
            : <Button variant="outline" onClick={() => setVisible(true)}>Show alert</Button>}
        </div>
        <div className={example}>
          <h3 className={sectionHeading}>Toast</h3>
          <p className="mb-4 text-muted">A brief notification that can be dismissed or left to expire.</p>
          <Button variant="outline" onClick={() => setNotification(count => count + 1)}>Show toast</Button>
          {notification > 0 && <Toast key={notification} title="Preview notification" type="foreground" duration={4500}>Press F8 to focus this notification.</Toast>}
        </div>
      </div>
    </GuideSection>
  );
}

function Overlays() {
  const [dialogOpen, setDialogOpen] = useState(false);
  return (
    <GuideSection id="overlays">
      <div className="grid gap-[var(--layout-gap)] md:grid-cols-3">
        <div className={example + " flex flex-col items-start"}>
          <h3 className={sectionHeading}>Dialog / modal</h3>
          <p className="mb-4 grow text-muted">A centered panel that keeps keyboard focus inside.</p>
          <Button variant="outline" onClick={() => setDialogOpen(true)}>Open dialog</Button>
          <Modal open={dialogOpen} onClose={() => setDialogOpen(false)} title="Keyboard shortcuts">
            <dl className="mb-5 space-y-2">
              <div className="flex flex-wrap justify-between gap-2"><dt>Open site search</dt><dd>⌘ K / Ctrl K</dd></div>
              <div className="flex justify-between gap-2"><dt>Close a panel</dt><dd>Esc</dd></div>
            </dl>
            <Button onClick={() => setDialogOpen(false)}>Done</Button>
          </Modal>
        </div>
        <div className={example + " flex flex-col items-start"}>
          <h3 className={sectionHeading}>Drawer / bottom sheet</h3>
          <p className="mb-4 grow text-muted">Opens as a centered modal on larger screens and slides up on phones.</p>
          <Drawer title="Shortlist details" description="The items included in this example shortlist."
            trigger={<Button variant="outline">Open drawer</Button>}>
            <ul className="divide-y divide-line">
              {["Evaluation accounts", "Payout rules", "Trading tools"].map(item => <li className="py-3" key={item}>{item}</li>)}
            </ul>
          </Drawer>
        </div>
        <div className={example + " flex flex-col items-start"}>
          <h3 className={sectionHeading}>Popover</h3>
          <p className="mb-4 grow text-muted">Contextual information beside the control that opened it.</p>
          <Popover title="Shortlist notes" trigger={<Button variant="outline">Open popover</Button>}>
            <p>Use notes to record the account rules you want to compare.</p>
          </Popover>
        </div>
      </div>
    </GuideSection>
  );
}

const cardExamples = [
  { value: "default", label: "Default", text: "Frosted glass for grouped content." },
  { value: "alternate", label: "Alternate", text: "A brighter glass tint for adjacent content." },
  { value: "accent", label: "Accent", text: "A gradient surface for a featured item." },
] as const;

function Content() {
  const [filter, setFilter] = useState("all");
  return (
    <GuideSection id="content">
      <div className="mb-5">
        <h3 className={sectionHeading}>Card &amp; filter group</h3>
        <div className="[&_.filters]:mt-0"><FilterGroup label="Filter card examples" value={filter} onValueChange={setFilter}
          options={[{ value: "all", label: "All cards" }, ...cardExamples]} /></div>
      </div>
      <div className="grid gap-[var(--layout-gap)] sm:grid-cols-3">
        {cardExamples.filter(card => filter === "all" || card.value === filter).map(card => (
          <Card key={card.value} tone={card.value}>
            <h4 className="mb-2 text-base font-semibold">{card.label}</h4>
            <p>{card.text}</p>
          </Card>
        ))}
      </div>
      <div className={exampleGrid + " mt-5"}>
        <div className={example}>
          <h3 className={sectionHeading}>Tag</h3>
          <div className="flex flex-wrap gap-2"><Tag>Evaluation</Tag><Tag>Funded account</Tag></div>
        </div>
        <div className={example}>
          <h3 className={sectionHeading}>FAQ</h3>
          <FAQ items={[
            { question: "Which typeface does customplus use?", answer: "DM Sans is used for headings, body copy and controls." },
          ]} />
        </div>
      </div>
      <div className="mt-5 [&>.partner-banner]:my-0">
        <h3 className={sectionHeading}>Partner banner</h3>
        <PartnerBanner />
      </div>
    </GuideSection>
  );
}

function Navigation() {
  const [page, setPage] = useState(1);
  const perPage = 3;
  const offset = (page - 1) * perPage;
  const topics = siteNavigationItems.slice(offset, offset + perPage);
  const link = "font-medium text-accent hover:text-cream";
  return (
    <GuideSection id="navigation">
      <div className={exampleGrid}>
        <div className={example}>
          <h3 className={sectionHeading}>Pagination</h3>
          <p className={small + " text-muted"} aria-live="polite">Topics {offset + 1}–{offset + topics.length} of {siteNavigationItems.length}</p>
          <ul className="my-3 divide-y divide-line">
            {topics.map(({ label }) => (
              <li key={label}><Link href={label === "Home" ? "/" : "/?section=" + encodeURIComponent(label)}
                className="flex items-center justify-between gap-3 py-2 hover:text-accent">{label}<Icon name="arrow" /></Link></li>
            ))}
          </ul>
          <Pagination page={page} totalPages={Math.ceil(siteNavigationItems.length / perPage)} onPageChange={setPage} label="Topic pages" />
        </div>
        <div className={example + " space-y-5"}>
          <div className="[&_.breadcrumbs]:pt-0">
            <h3 className={sectionHeading}>Breadcrumbs</h3>
            <Breadcrumbs items={[{ label: "Typography & components" }]} />
          </div>
          <div className="border-t border-line pt-4">
            <h3 className={sectionHeading}>Site layout</h3>
            <p className="mb-3 text-muted">The shared frame holds the header, its dropdowns and search popup, and the footer. Use ⌘ K or Ctrl K to try search.</p>
            <div className="flex flex-wrap gap-x-5 gap-y-2"><Link href="/" className={link}>Open homepage</Link><a href="#footer" className={link}>Go to footer</a></div>
          </div>
        </div>
      </div>
    </GuideSection>
  );
}

export function ComponentGuide() {
  return (
    <div className="page-container pb-10">
      <header className="border-b border-line pt-8 pb-6 md:pt-10">
        <h1 className="text-[length:var(--text-display)] leading-[1.25]">Typography <span className="text-accent">&amp;</span> components</h1>
        <p className="mt-2 max-w-[42rem] text-muted">Explore the DM Sans type scale and try the controls used across customplus.</p>
      </header>
      <div className="grid items-start gap-6 pt-6 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[13rem_minmax(0,1fr)] xl:gap-12">
        <SectionIndex sections={sectionLinks} />
        <div className="grid min-w-0 gap-[var(--section-gap)]">
          <Typography /><Actions /><FormControls /><Feedback /><Overlays /><Content /><Navigation />
        </div>
      </div>
    </div>
  );
}
