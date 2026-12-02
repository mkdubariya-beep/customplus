// PURPOSE: Renders the site search launcher and responsive search dialog.
// INPUTS/OUTPUTS: Exports HeaderSearch and HeaderSearchItem. Filters navigation items and static firm records and calls selection handlers.
// DEPENDS ON: Radix Dialog and RadioGroup, Next.js navigation, the program catalog, Icon, local logos, and glass-surface.
// USED BY: layout/header.tsx.
// NOTES: Desktop uses a dense ink tint and lighter frost for readable results. Phones use solid ink. Firm ratings are samples.

"use client";
import { tw } from "@/styles/tw";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { Dialog, RadioGroup } from "radix-ui";
import { Icon } from "@/components/ui/core/icon";
import { programs } from "@/app/(public)/prop-firms/programs";

type SearchFirm = {
  name: string;
  logo: string;
  country: string;
  flag: string;
  years: string;
  rating: number;
  reviews: number;
};

// Static design fixtures from the supplied reference and reference pages,
// captured 5 November 2026. These are not a live directory feed.
const searchFirms: SearchFirm[] = [
  { name: "Goat Funded Trader", logo: "goat", country: "Hong Kong", flag: "🇭🇰", years: "3", rating: 4.0, reviews: 1296 },
  { name: "FundingPips", logo: "fundingpips", country: "Dubai (UAE)", flag: "🇦🇪", years: "4", rating: 4.2, reviews: 1260 },
  { name: "FundedNext", logo: "fundednext", country: "Dubai (UAE)", flag: "🇦🇪", years: "4", rating: 4.3, reviews: 918 },
  { name: "FTMO", logo: "ftmo", country: "Czechia", flag: "🇨🇿", years: "10+", rating: 4.5, reviews: 219 },
  { name: "Alpha Capital", logo: "alpha", country: "United Kingdom", flag: "🇬🇧", years: "5", rating: 4.4, reviews: 1166 },
  { name: "The5ers", logo: "the5ers", country: "United Kingdom", flag: "🇬🇧", years: "10+", rating: 4.7, reviews: 1401 },
  { name: "E8 Markets", logo: "e8", country: "United States", flag: "🇺🇸", years: "5", rating: 4.8, reviews: 496 },
  { name: "AquaFunded", logo: "aqua", country: "Dubai (UAE)", flag: "🇦🇪", years: "2", rating: 4.4, reviews: 329 },
];

export type HeaderSearchItem = { label: string; description: string; firm?: SearchFirm; profileSlug?: string };
const firmItems: HeaderSearchItem[] = searchFirms.map(firm => ({
  label: firm.name, description: `${firm.country} · ${firm.years} years in operation`, firm,
}));
for (const program of programs) {
  const item = firmItems.find(item => item.label === program.firm);
  if (item) {
    item.profileSlug = program.slug;
    item.description += ` · ${program.plan}`;
  } else {
    firmItems.push({ label: program.firm, description: program.plan, profileSlug: program.slug });
  }
}
const defaultPages = ["Prop firms", "Offers", "Coupon codes", "Compare prop firms", "News"];
const categories = [
  { value: "all", label: "All" },
  { value: "firms", label: "Firms" },
  { value: "pages", label: "Tools & pages" },
];

function FirmLogo({ firm }: { firm: SearchFirm }) {
  const src = programs.find(program => program.firm === firm.name)?.logo ?? `/images/firms/${firm.logo}.svg`;
  return <img className={tw(s.logo, firm.logo === "the5ers" && "p-1")} src={src} alt="" width="44" height="44" />;
}

export function HeaderSearch({ items, triggerClassName, onNavigate, onSelect, onOpen, keyboardShortcut = false }: {
  keyboardShortcut?: boolean;
  items: HeaderSearchItem[];
  triggerClassName: string;
  onNavigate?: (label: string) => void;
  onSelect?: (label: string) => void;
  onOpen: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!keyboardShortcut) return;
    function handleShortcut(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        trigger.current?.click();
      }
    }
    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, [keyboardShortcut]);
  const results = useRef<HTMLDivElement>(null);
  const instance = useId();
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const matches = (item: HeaderSearchItem) => `${item.label} ${item.description}`.toLocaleLowerCase().includes(normalizedQuery);
  const firms = normalizedQuery || category === "firms" ? firmItems.filter(matches) : firmItems.slice(0, 5);
  const pages = normalizedQuery || category === "pages"
    ? items.filter(matches)
    : defaultPages.map(label => items.find(item => item.label === label)).filter((item): item is HeaderSearchItem => Boolean(item));
  const visible = category === "firms" ? firms : category === "pages" ? pages : [...firms, ...pages];

  function changeCategory(value: string) {
    setCategory(value);
    if (results.current) results.current.scrollTop = 0;
  }

  function changeOpen(next: boolean) {
    setOpen(next);
    if (next) {
      setQuery("");
      setCategory("all");
      onOpen();
    }
  }

  function select(item: HeaderSearchItem) {
    changeOpen(false);
    onSelect?.(item.label);
    if (item.profileSlug) router.push(`/prop-firms/${item.profileSlug}`);
    else if (!item.firm) onNavigate?.(item.label);
  }

  function moveResult(event: KeyboardEvent<HTMLElement>) {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const buttons = Array.from(results.current?.querySelectorAll<HTMLButtonElement>("[data-search-result]") || []);
    if (!buttons.length) return;
    event.preventDefault();
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const index = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 :
      event.key === "ArrowDown" ? (current + 1) % buttons.length : (current <= 0 ? buttons.length : current) - 1;
    buttons[index].focus();
    buttons[index].scrollIntoView({ block: "nearest" });
  }

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Trigger asChild>
        <button ref={trigger} type="button" className={tw(triggerClassName)} aria-label="Open search" title="Search"><Icon name="search" /></button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={tw(s.overlay, "overlay-backdrop")} data-testid="search-overlay" data-overlay-backdrop />
        <Dialog.Content className={tw(s.dialog, "overlay-panel")} data-overlay-panel
          onOpenAutoFocus={event => { event.preventDefault(); input.current?.focus(); }}>
          <Dialog.Title className={tw("sr-only")}>Search customplus</Dialog.Title>
          <Dialog.Description className={tw("sr-only")}>Search firms, pages and trading tools. Use arrow keys to move through results, Enter to select one, and Escape to close search.</Dialog.Description>
          <form role="search" className={tw(s.field)} onSubmit={event => {
            event.preventDefault();
            const item = visible[0];
            if (item) select(item);
          }}>
            <Icon name="search" />
            <input ref={input} value={query} type="search" aria-label="Search navigation" placeholder="Search firms, offers, tools…"
              autoComplete="off" spellCheck={false} enterKeyHint="search" aria-controls={`${instance}-results`}
              onChange={event => setQuery(event.target.value)}
              onKeyDown={event => { if (["ArrowDown", "ArrowUp"].includes(event.key)) moveResult(event); }} />
            <Dialog.Close asChild>
              <button type="button" className={tw(s.close)} aria-label="Close search" aria-keyshortcuts="Escape">
                <Icon name="close" />
              </button>
            </Dialog.Close>
            <kbd className="hidden shrink-0 pr-1 font-sans text-xs sm:block" aria-hidden="true">Esc</kbd>
          </form>
          <RadioGroup.Root orientation="horizontal" aria-label="Search categories" aria-controls={`${instance}-results`}
            value={category} onValueChange={changeCategory} className={s.categories}>
            {categories.map(option => (
              <RadioGroup.Item key={option.value} value={option.value} className={s.category}>
                {option.label}
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
          <div ref={results} id={`${instance}-results`} className={tw(s.results)} role="region" aria-label="Search results" tabIndex={0}
            onKeyDown={event => { if (event.target instanceof HTMLElement && event.target.hasAttribute("data-search-result")) moveResult(event); }}>
            <p className={tw("sr-only")} role="status" aria-live="polite">{visible.length} {visible.length === 1 ? "result" : "results"}</p>
            <div className={tw(s.list)}>
              {visible.map(item => (
                <button type="button" key={item.label} className={tw(s.resultRow, !item.firm && !item.profileSlug && s.pageRow)} data-search-result data-result-kind={item.firm || item.profileSlug ? "firm" : "page"}
                  aria-label={item.label}
                  aria-describedby={item.firm ? `${instance}-${item.firm.logo}` : undefined}
                  onClick={() => select(item)}>
                  {item.firm ? <FirmLogo firm={item.firm} /> : item.profileSlug ? (
                    <span aria-hidden="true" className={tw(s.pageIcon, "font-semibold")}>{item.label[0]}</span>
                  ) : <span className={tw(s.pageIcon)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6V3Z M14 3v5h4 M9 12h6 M9 16h6" /></svg></span>}
                  <span className={tw(s.resultCopy)}><strong>{item.label}</strong>{item.firm ? <small>{item.firm.rating.toFixed(1)} / 5 · {item.firm.reviews.toLocaleString("en-US")} reviews</small> : item.profileSlug && <small>{item.description}</small>}</span>
                  <Icon name="arrow" className={tw(s.resultArrow)} />
                  {item.firm && <span className={tw("sr-only")} id={`${instance}-${item.firm.logo}`}>Sample rating {item.firm.rating.toFixed(1)} from {item.firm.reviews} reviews. {item.firm.country}. {item.firm.years} years in operation.</span>}
                </button>
              ))}
            </div>
            {!visible.length && <div className={tw(s.empty)}><Icon name="search" /><strong>No results found</strong><p>Nothing matches “{query.trim()}”. Try another firm, offer or tool.</p><button type="button" className={tw(s.textAction)} onClick={() => { setQuery(""); changeCategory("all"); input.current?.focus(); }}>Explore all results<Icon name="arrow" /></button></div>}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// Search popup styles and the class names used by its selectors.
const s = {
  logo: [
    "fp-search-logo",
    String.raw`w-7 h-7 shrink-0 [background:#111] object-contain rounded-ui border border-solid border-[color:#ffffff21]`,
  ].join(" "),
  overlay: [
    "fp-search-overlay",
    String.raw`fixed [z-index:80] top-0 right-0 bottom-0 left-0 [background:#0009] [-webkit-backdrop-filter:blur(6px)]`,
    String.raw`[backdrop-filter:blur(6px)]`,
  ].join(" "),
  dialog: [
    "fp-search-dialog",
    String.raw`[--search-fg:var(--color-cream)] [--search-muted:#aaa9ac] sm:[--search-muted:var(--color-muted)]`,
    String.raw`[--search-line:#ffffff21] [--search-hover:#ffffff0d] [--search-active:var(--color-accent)] fixed [z-index:81]`,
    String.raw`flex flex-col overflow-hidden bg-ink [color:var(--search-fg)] not-italic font-normal text-[length:14px] leading-[22px]`,
    String.raw`font-sans outline-none [transform-origin:top_center] [&_svg]:w-5 [&_svg]:h-5 [&_svg]:shrink-0`,
    String.raw`max-sm:inset-0 max-sm:h-dvh max-sm:pt-[env(safe-area-inset-top)] max-sm:pb-[env(safe-area-inset-bottom)]`,
    String.raw`sm:[--overlay-base-transform:translateX(-50%)] sm:left-1/2 sm:[transform:translateX(-50%)] sm:w-[min(640px,_calc(100vw_-_48px))]`,
    String.raw`sm:glass-surface sm:rounded-ui sm:bg-ink/90 sm:backdrop-blur-[6px] sm:[background-image:linear-gradient(155deg,rgb(255_255_255_/_2%),transparent_65%)]`,
    String.raw`sm:inset-shadow-[0_1px_0_#ffffff0f] sm:shadow-[0_24px_80px_#0008]`,
    String.raw`sm:[@media(height>500px)]:top-[min(12dvh,_112px)] sm:[@media(height>500px)]:max-h-[calc(100dvh_-_min(12dvh,_112px)_-_24px)]`,
    String.raw`sm:[@media(height<=500px)]:top-2 sm:[@media(height<=500px)]:max-h-[calc(100dvh_-_16px)]`,
    String.raw`[&_button:focus-visible]:[outline-offset:-2px]`,
  ].join(" "),
  field: [
    "fp-search-field",
    String.raw`flex items-center min-h-14 shrink-0 [border-bottom-width:1px] [border-bottom-style:solid]`,
    String.raw`[border-bottom-color:var(--search-line)] [color:var(--search-muted)] py-2.5 [@media(width>639px)]:px-4`,
    String.raw`[@media(width>639px)]:gap-3 [@media(width<=639px)]:px-3 [@media(width<=639px)]:gap-2 [&_>_svg]:w-4.5 [&_>_svg]:h-4.5`,
    String.raw`[&_input]:w-full [&_input]:min-w-0 [&_input]:[outline:0] [&_input]:bg-transparent [&_input]:[color:var(--search-fg)]`,
    String.raw`[&_input]:not-italic [&_input]:font-normal [&_input]:text-[length:16px] [&_input]:leading-[24px] [&_input]:font-sans`,
    String.raw`[&_input]:p-0 [&_input]:border-0 [&_input]:border-none [&_input]:border-[color:currentColor]`,
    String.raw`[&_input::placeholder]:[color:var(--search-muted)] [&_input::placeholder]:opacity-[1]`,
    String.raw`[&_input::-webkit-search-cancel-button]:hidden`,
  ].join(" "),
  close: "fp-search-close grid size-8 shrink-0 place-items-center rounded-ui bg-transparent [color:var(--search-muted)] hover:[color:var(--search-fg)] sm:hidden",
  results: [
    "fp-search-results",
    String.raw`min-h-0 overflow-y-auto [overscroll-behavior:contain] [scrollbar-width:thin] [scrollbar-color:#7776_transparent]`,
    String.raw`[scroll-padding-block:8px] p-2 max-sm:flex-1 sm:max-h-[560px]`,
    String.raw`[&:focus-visible]:[outline:1px_solid_var(--focus-ring-color)] [&:focus-visible]:[outline-offset:-2px]`,
  ].join(" "),
  categories: "fp-search-categories flex h-11 shrink-0 items-stretch gap-1 border-b border-[color:var(--search-line)] px-3 sm:px-4",
  category: [
    "fp-search-category relative inline-flex items-center whitespace-nowrap rounded-ui bg-transparent px-2.5 text-sm font-medium [color:var(--search-muted)]",
    "hover:[color:var(--search-fg)] data-[state=checked]:[color:var(--search-active)]",
    "after:absolute after:inset-x-2.5 after:bottom-0 after:h-px after:rounded-full data-[state=checked]:after:bg-[color:var(--search-active)]",
  ].join(" "),
  textAction: [
    "fp-search-textAction",
    String.raw`inline-flex items-center min-h-8 bg-transparent [color:var(--search-active)] text-[length:13px] leading-[20px] px-0`,
    String.raw`py-1 rounded-ui border-0 border-none border-[color:currentColor] gap-2 [&_svg]:w-4 [&_svg]:h-4`,
    String.raw`[&:hover]:opacity-[.8]`,
  ].join(" "),
  list: [
    "fp-search-list",
    String.raw`grid gap-0`,
  ].join(" "),
  resultRow: [
    "fp-search-resultRow",
    String.raw`grid items-center w-full min-h-14 bg-transparent [color:var(--search-fg)] text-left py-[9px] rounded-ui border-0`,
    String.raw`border-none border-[color:currentColor] [@media(width>359px)]:[grid-template-columns:30px_minmax(0,_1fr)_16px]`,
    String.raw`[@media(width>639px)]:px-3 [@media(width>639px)]:gap-3 [@media(359px<width<=639px)]:px-2.5`,
    String.raw`[@media(359px<width<=639px)]:gap-2.5 [@media(width<=359px)]:[grid-template-columns:28px_minmax(0,_1fr)_16px]`,
    String.raw`[@media(width<=359px)]:px-2 [@media(width<=359px)]:gap-2 [&:hover]:[background:var(--search-hover)]`,
    String.raw`[&:focus-visible]:[background:var(--search-hover)]`,
  ].join(" "),
  pageRow: [
    "fp-search-pageRow",
    String.raw`min-h-12`,
  ].join(" "),
  pageIcon: [
    "fp-search-pageIcon",
    String.raw`grid [place-items:center] w-7 h-7 [color:var(--search-muted)] rounded-ui border border-solid`,
    String.raw`border-[color:var(--search-line)] [&_svg]:w-[15px] [&_svg]:h-[15px]`,
  ].join(" "),
  resultCopy: [
    "fp-search-resultCopy",
    String.raw`grid min-w-0 gap-0.5 [&_strong]:[overflow-wrap:anywhere] [&_strong]:text-[length:13px] [&_strong]:leading-[18px]`,
    String.raw`[&_strong]:font-normal [&_small]:text-[length:11px] [&_small]:leading-[16px] [&_small]:[color:var(--search-muted)]`,
  ].join(" "),
  resultArrow: [
    "fp-search-resultArrow",
    String.raw`[.fp-search-dialog_&]:w-4 [.fp-search-dialog_&]:h-4 [.fp-search-dialog_&]:[color:inherit]`,
    String.raw`[.fp-search-dialog_&]:opacity-[0] [.fp-search-dialog_&]:[transition:none] [.fp-search-dialog_&]:pointer-events-none`,
    String.raw`[.fp-search-resultRow:hover_&]:opacity-[1] [.fp-search-resultRow:focus-visible_&]:opacity-[1]`,
  ].join(" "),
  empty: [
    "fp-search-empty",
    String.raw`grid [justify-items:center] [align-content:center] min-h-[248px] text-center px-3 py-6 gap-2.5 [&_>_svg]:w-7`,
    String.raw`[&_>_svg]:h-7 [&_>_svg]:[color:var(--search-muted)] [&_strong]:text-[length:16px] [&_strong]:font-medium`,
    String.raw`[&_p]:max-w-[330px] [&_p]:[color:var(--search-muted)] [&_p]:[overflow-wrap:anywhere]`,
  ].join(" "),
} as const;
