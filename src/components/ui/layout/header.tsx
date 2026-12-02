// PURPOSE: Renders the Balanced site header, shortcuts, mobile menu, and account links.
// INPUTS/OUTPUTS: Session capabilities and SiteFrame state determine public navigation and account controls.
// DEPENDS ON: Next.js Link, SiteFrame, HeaderSearch, SocialLinks, Radix DropdownMenu, SignOut, Icon, and glass utilities.
// USED BY: PublicFrame.
// NOTES: Mobile tiles and the centered social pill use a glass sheen on an ink canvas. Keyboard opening focuses the first enabled dropdown item.

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import { tw } from "@/styles/tw";
import { siteNavigationItems, useSiteFrame } from "./frame";
import { HeaderSearch } from "./search-popup";
import { SocialLinks } from "./social-links";
import { Icon } from "@/components/ui/core/icon";
import { SignOut } from "@/components/auth-controls";

export type HeaderMenuItem = { label: string; description: string; destination?: string };

/** A compact text-only navigation list. */
export function HeaderDropdown({ label, items, section, open, onOpenChange, onNavigate }: {
  label: string;
  items: HeaderMenuItem[];
  section: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (section: string) => void;
}) {
  const id = useId();
  const [inputMode, setInputMode] = useState<"pointer" | "keyboard">("pointer");
  const trigger = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedByHover = useRef(false);
  const returnFocus = useRef(true);

  function cancelClose() {
    if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }

  useEffect(() => {
    if (!open) cancelClose();
    return cancelClose;
  }, [open]);

  function enterTrigger(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    cancelClose();
    setInputMode("pointer");
    if (!open) {
      openedByHover.current = true;
      returnFocus.current = false;
      onOpenChange(true);
    }
  }

  function leave(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    cancelClose();
    closeTimer.current = setTimeout(() => {
      returnFocus.current = false;
      onOpenChange(false);
    }, 160);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (["Shift", "Control", "Alt", "Meta"].includes(event.key)) return;
    cancelClose();
    setInputMode("keyboard");
    returnFocus.current = true;
  }

  return (
    <DropdownMenu.Root open={open} onOpenChange={next => { cancelClose(); onOpenChange(next); }} modal={false}>
      <DropdownMenu.Trigger ref={trigger} className={tw(s.bridgeNavButton)}
        onPointerEnter={enterTrigger} onPointerLeave={leave}
        onPointerDown={event => {
          setInputMode("pointer");
          returnFocus.current = true;
          // Clicking an already-hovered trigger keeps its menu open.
          if (open && openedByHover.current && event.button === 0 && !event.ctrlKey) {
            event.preventDefault();
            event.currentTarget.focus({ preventScroll: true });
          }
          openedByHover.current = false;
        }}
        onKeyDownCapture={event => {
          handleKeyDown(event);
          if (open && openedByHover.current && ["ArrowDown", "Enter", " "].includes(event.key)) {
            event.preventDefault();
            openedByHover.current = false;
            content.current?.focus();
          }
        }}>
        {label}<Icon name="down" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content ref={content} className={tw(s.dropdown, "overlay-panel", s.dropdownSurface)} data-menu-surface data-overlay-panel
          data-menu-input={inputMode} aria-label={`${label} menu`}
          align="start" alignOffset={-16} sideOffset={8} collisionPadding={12} loop
          onPointerEnter={() => { cancelClose(); setInputMode("pointer"); }} onPointerLeave={leave}
          onPointerMoveCapture={() => setInputMode("pointer")} onKeyDownCapture={handleKeyDown}
          onFocus={event => {
            const panel = event.currentTarget;
            if (event.target !== panel || inputMode !== "keyboard") return;
            // Give Radix its normal entry focus first. Move from the panel only when it still holds focus.
            queueMicrotask(() => {
              if (document.activeElement !== panel) return;
              panel.querySelector<HTMLElement>('[role="menuitem"]:not([data-disabled])')?.focus({ preventScroll: true });
            });
          }}
          onInteractOutside={event => {
            const target = event.detail.originalEvent.target;
            if (target instanceof Node && trigger.current?.contains(target)) event.preventDefault();
          }}
          onCloseAutoFocus={event => { if (!returnFocus.current) event.preventDefault(); }}>
          {items.map((item, index) => (
            <DropdownMenu.Item className={tw(s.dropdownItem)} key={item.label} textValue={item.label}
              aria-label={item.label} aria-describedby={`${id}-${index}`}
              aria-current={section === (item.destination ?? item.label) ? "page" : undefined}
              onSelect={() => { returnFocus.current = true; onNavigate(item.destination ?? item.label); }}>
              <span className={tw(s.dropdownLabel)}>{item.label}</span>
              <span className={tw("sr-only")} id={`${id}-${index}`}>{item.description}</span>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

const primaryLinks = ["Prop firms", "Compare", "Offers", "News", "Giveaways"];
const shortcuts = [
  "Home",
  "Prop firm payouts",
  "Rule changes tracker",
  "Funded account giveaway",
  "Compare prop firms",
  "Coupon codes",
  "Position size calculator",
];
const menus: Record<string, HeaderMenuItem[]> = {
  "Prop firms": [
    { label: "Compare prop firms", description: "Bring firms and their trading conditions side by side." },
    { label: "Reviews", description: "Explore trader perspectives before your next move." },
    { label: "Favorite Firms", description: "Keep your shortlist together in one place." },
    { label: "Browse all firms", destination: "Prop firms", description: "Search the directory by market and evaluation type." },
    { label: "Challenges", description: "Explore evaluation formats and account options." },
  ],
  Giveaways: [
    { label: "Funded account giveaway", description: "Discover funded account opportunities." },
    { label: "Offers", description: "Explore offers for your next challenge." },
  ],
};

const mobileGroups = [
  { label: "Explore", items: ["Home", ...primaryLinks] },
  { label: "Quick links", items: shortcuts.slice(1) },
  {
    label: "More topics",
    items: siteNavigationItems.map(({ label }) => label).filter(label => !primaryLinks.includes(label) && !shortcuts.includes(label)),
  },
];

/** The shared Balanced header, navigation controls, and account links. */
export function SiteHeader({ signedIn, showAdmin }: { signedIn: boolean; showAdmin: boolean }) {
  const pathname = usePathname();
  const { currentSection: section, navigate, mobileMenuOpen, setMobileMenuOpen } = useSiteFrame();
  const activeShortcut = section === "Compare" ? "Compare prop firms" : section;
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const mobileMenuId = useId();
  const brandTrigger = useRef<HTMLButtonElement>(null);
  const mobileMenuTrigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
  }, [pathname, setMobileMenuOpen]);

  useEffect(() => {
    const trigger = mobileMenuTrigger.current;
    const header = trigger?.closest("header");
    if (!mobileMenuOpen || !trigger || !header) return;

    const observer = new ResizeObserver(() => {
      if (!trigger.getClientRects().length) {
        setMobileMenuOpen(false);
        requestAnimationFrame(() => brandTrigger.current?.focus({ preventScroll: true }));
      }
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, [mobileMenuOpen, setMobileMenuOpen]);

  function closeNavigation() {
    setOpenMenu(null);
    setMobileMenuOpen(false);
  }

  function selectSection(item: string) {
    closeNavigation();
    navigate(item);
  }

  const brandControl = (
    <button ref={brandTrigger} className={tw(s.brand)} onClick={() => selectSection("Home")} title="Return to Home">
      <span className={tw(s.brandName)}>customplus</span>
    </button>
  );
  const navigationControl = (
    <nav className={tw(s.inlineNavigation)} aria-label="Primary navigation">
      {primaryLinks.map(item => menus[item] ? (
        <HeaderDropdown key={item} label={item} items={menus[item]} section={section}
          open={openMenu === item} onOpenChange={next => setOpenMenu(current => next ? item : current === item ? null : current)}
          onNavigate={selectSection} />
      ) : <button key={item} className={tw(s.bridgeNavButton)} onClick={() => selectSection(item)} aria-current={section === item ? "page" : undefined}>{item}</button>)}
    </nav>
  );
  const searchControl = (
    <HeaderSearch items={siteNavigationItems} keyboardShortcut triggerClassName={`${s.iconButton} ${s.searchTrigger}`}
      onNavigate={selectSection} onOpen={closeNavigation} />
  );
  const accountControls = signedIn ? (
    <>
      <Link href="/account" className={tw(s.accountLink, s.signInLink)} onNavigate={closeNavigation}>My account</Link>
      {showAdmin && <Link href="/admin" className={tw(s.accountLink, s.signUpLink)} onNavigate={closeNavigation}>Admin</Link>}
      <div className="flex min-w-0 flex-col items-stretch text-center [&_small]:text-error">
        <SignOut className={tw(s.accountLink, s.signUpLink)} />
      </div>
    </>
  ) : (
    <>
      <Link href="/signup" className={tw(s.accountLink, s.signUpLink)} onNavigate={closeNavigation}>Sign up</Link>
      <Link href="/login" className={tw(s.accountLink, s.signInLink)} onNavigate={closeNavigation}>Sign in</Link>
    </>
  );
  const mobileMenu = (
    <div id={mobileMenuId} className={s.mobileMenu} data-state={mobileMenuOpen ? "open" : "closed"} inert={!mobileMenuOpen}>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="page-container grid gap-4 pt-4 pb-6">
          <nav aria-label="Menu navigation" className="grid gap-6">
            {mobileGroups.map(({ label, items }) => (
              <section key={label} className="min-w-0">
                <h3 className="mb-2 text-xs leading-[18px] font-medium text-muted">{label}</h3>
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {items.map(item => (
                    <li key={item}>
                      <button type="button" className={s.mobileLink} onClick={() => {
                        selectSection(item);
                        mobileMenuTrigger.current?.focus();
                      }} aria-current={section === item ? "page" : undefined}>
                        <span className="min-w-0 wrap-anywhere">{item}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
          <SocialLinks className="justify-self-center" />
        </div>
      </div>
      <div className="shrink-0 border-t border-line bg-ink py-3 sm:hidden">
        <div className={s.phoneAccounts}>{accountControls}</div>
      </div>
    </div>
  );

  return (
    <header className={tw(s.header)} data-site-header="balanced" data-mobile-menu-open={mobileMenuOpen || undefined}
      onKeyDown={event => {
        if (!mobileMenuOpen || event.key !== "Escape" || event.defaultPrevented) return;
        event.preventDefault();
        setMobileMenuOpen(false);
        mobileMenuTrigger.current?.focus();
      }}>
      <div className={tw("mx-auto w-full max-w-[var(--content-width)] px-[var(--header-gutter)]")}>
        <div className={tw(s.topRow)} data-testid="header-first-row">
          {brandControl}
          {navigationControl}
          {searchControl}
          <div className={s.actions}>{accountControls}</div>
          <button ref={mobileMenuTrigger} type="button" className={tw(s.iconButton, s.menuTrigger)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} aria-controls={mobileMenuId}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <Icon name={mobileMenuOpen ? "close" : "menu"} />
          </button>
        </div>
        <div className={tw(s.navWrap)} inert={mobileMenuOpen}>
          <nav className={tw(s.shortcutDock)} aria-label="Quick navigation" data-shortcut-design="divided">
            {shortcuts.map(label => (
              <button key={label} className={tw(s.dockItem)} aria-label={label} title={label} data-shortcut={label}
                onClick={() => selectSection(label)} aria-current={activeShortcut === label ? "page" : undefined}><span>{label}</span></button>
            ))}
          </nav>
        </div>
      </div>
      {mobileMenu}
    </header>
  );
}

const s = {
  bridgeNavButton: [
    "fp-header-bridgeNavButton",
    String.raw`inline-flex items-center bg-transparent text-muted text-[length:14px] whitespace-nowrap px-0 py-3 border-0`,
    String.raw`border-none border-[color:currentColor] gap-1.5 [&_svg]:w-[13px] [&_svg]:h-[13px]`,
    String.raw`[&_svg]:[transition:transform_150ms_ease] [&:is(:hover,[data-state="open"])]:[color:var(--header-hover-color)]`,
    String.raw`[&[aria-current]:not(:hover)]:text-accent [.fp-header-site_&]:min-h-9 [.fp-header-site_&]:text-[length:14px]`,
    String.raw`[.fp-header-site_&]:leading-[20px] [.fp-header-site_&]:py-2 [&[data-state="open"]_svg]:[transform:rotate(180deg)]`,
  ].join(" "),
  dropdown: [
    "fp-header-dropdown",
    String.raw`[--header-hover-color:#fff]`,
    String.raw`[color:var(--menu-foreground)] [z-index:70] font-sans flex flex-col w-[200px] min-w-0 max-w-[calc(100vw_-_24px)]`,
    String.raw`max-h-[min(480px,_var(--radix-dropdown-menu-content-available-height))] overflow-y-auto`,
    String.raw`[overscroll-behavior:contain] glass-surface glass-panel p-2 rounded-ui gap-0`,
    String.raw`[&_button]:font-sans [&_svg]:w-5 [&_svg]:h-5 [&_svg]:shrink-0`,
  ].join(" "),
  dropdownSurface: [
    "menu-surface",
    String.raw`[transform-origin:var(--radix-select-content-transform-origin,var(--radix-dropdown-menu-content-transform-origin,top))]`,
  ].join(" "),
  dropdownItem: [
    "fp-header-dropdownItem",
    String.raw`flex items-center justify-between cursor-pointer [outline:0] min-h-8.5 text-[length:var(--text-body)]`,
    String.raw`leading-[var(--line-body)] px-2 py-1.5 rounded-ui gap-5 [&_svg]:w-[15px] [&_svg]:h-[15px]`,
    String.raw`[&[data-highlighted]]:[background:var(--menu-highlight)] [&[data-highlighted]]:[color:var(--menu-foreground)]`,
    String.raw`[.fp-header-dropdown_&]:items-center [.fp-header-dropdown_&]:justify-start [.fp-header-dropdown_&]:min-h-9`,
    String.raw`[.fp-header-dropdown_&]:bg-transparent [.fp-header-dropdown_&]:text-left [.fp-header-dropdown_&]:px-2.5`,
    String.raw`[.fp-header-dropdown_&]:py-2 [.fp-header-dropdown_&]:gap-0`,
    String.raw`[.fp-header-dropdown_&[data-highlighted]]:bg-transparent`,
    String.raw`[.fp-header-dropdown_&[data-highlighted]]:[color:var(--header-hover-color)]`,
    String.raw`[.fp-header-dropdown[data-menu-input="keyboard"]_&[data-highlighted]]:[outline:1px_solid_var(--focus-ring-color)]`,
    String.raw`[.fp-header-dropdown[data-menu-input="keyboard"]_&[data-highlighted]]:[outline-offset:-2px]`,
  ].join(" "),
  dropdownLabel: [
    "fp-header-dropdownLabel",
    String.raw`[color:inherit] text-[length:14px] font-normal leading-[20px]`,
  ].join(" "),
  header: [
    "fp-header-header",
    "[--header-primary-height:3.25rem]",
    String.raw`[@container_headerpreview_(width>1030px)]:pt-6 [@container_headerpreview_(width>1030px)]:pb-7`,
    String.raw`[@container_headerpreview_(width>1030px)]:px-7 relative`,
    String.raw`[@container_headerpreview_(580px<width<=1030px)]:p-5.5 [@container_headerpreview_(350px<width<=580px)]:px-4`,
    String.raw`[@container_headerpreview_(350px<width<=580px)]:py-4.5`,
    String.raw`[@container_headerpreview_(width<=580px)]:[background-image:none] [@container_headerpreview_(width<=350px)]:px-3`,
    String.raw`[@container_headerpreview_(width<=350px)]:py-3.5 [.fp-header-viewport_&]:sticky [.fp-header-viewport_&]:top-0`,
    String.raw`[.fp-header-viewport_&]:[z-index:30] [.fp-header-viewport_&]:[border-bottom-width:0]`,
    String.raw`[.fp-header-viewport_&]:[border-bottom-style:none] [.fp-header-viewport_&]:[border-bottom-color:currentColor]`,
    String.raw`[@container_headerpreview_(width<=580px)]:[.fp-header-site_&]:[background-image:none]`,
    String.raw`[.fp-header-site_&]:[border-bottom-width:0] [.fp-header-site_&]:[border-bottom-style:none]`,
    String.raw`[.fp-header-site_&]:[border-bottom-color:currentColor] [.fp-header-site_&]:bg-ink`,
    String.raw`[.fp-header-site_&]:[backdrop-filter:none] [.fp-header-site_&]:[-webkit-backdrop-filter:none]`,
    String.raw`[.fp-header-site_&]:[box-shadow:none] [.fp-header-site_&]:p-0`,
    String.raw`[.fp-header-viewport_.fp-header-site_&]:[border-bottom-width:0]`,
    String.raw`[.fp-header-viewport_.fp-header-site_&]:[border-bottom-style:none]`,
    String.raw`[.fp-header-viewport_.fp-header-site_&]:[border-bottom-color:currentColor]`,
    String.raw`[.fp-header-viewport_.fp-header-site_&]:bg-ink`,
    String.raw`[.fp-header-viewport_.fp-header-site_&]:[backdrop-filter:none]`,
    String.raw`[.fp-header-viewport_.fp-header-site_&]:[-webkit-backdrop-filter:none]`,
    String.raw`[.fp-header-viewport_.fp-header-site_&]:[box-shadow:none] [.fp-header-viewport_.fp-header-site_&]:p-0`,
  ].join(" "),
  topRow: [
    "fp-header-topRow",
    String.raw`grid items-center [--header-hover-color:#fff]`,
    String.raw`[@container_headerpreview_(width>580px)]:[grid-template-columns:max-content_minmax(200px,_1fr)_max-content_max-content]`,
    String.raw`[@container_headerpreview_(width>580px)]:gap-y-4.5 [@container_headerpreview_(width>1230px)]:gap-x-5.5`,
    String.raw`[@container_headerpreview_(580px<width<=1230px)]:gap-x-3`,
    String.raw`[@container_headerpreview_(width<=580px)]:[grid-template-columns:minmax(0,_1fr)_30px_30px]`,
    String.raw`[@container_headerpreview_(width<=580px)]:[grid-template-rows:auto_auto]`,
    String.raw`[@container_headerpreview_(width<=580px)]:gap-y-4 [@container_headerpreview_(350px<width<=580px)]:gap-x-2`,
    String.raw`[@container_headerpreview_(width<=350px)]:gap-x-0.5 [.fp-header-site_&]:relative [.fp-header-site_&]:[z-index:3]`,
    String.raw`[.fp-header-site_&]:[border-bottom-width:0] [.fp-header-site_&]:[border-bottom-style:none]`,
    String.raw`[.fp-header-site_&]:[border-bottom-color:currentColor] [.fp-header-site_&]:max-w-[1920px] [.fp-header-site_&]:pb-0`,
    String.raw`[.fp-header-site_&]:flex [.fp-header-site_&]:items-center [.fp-header-site_&]:min-h-[var(--header-primary-height)]`,
    String.raw`[.fp-header-site_&]:[grid-template-rows:none] [.fp-header-site_&]:mx-auto`,
    String.raw`[@container_headerpreview_(width>1200px)]:[.fp-header-site_&]:[grid-template-columns:max-content_minmax(0,_1fr)_36px_max-content]`,
    String.raw`[@container_headerpreview_(700px<width<=1200px)]:[.fp-header-site_&]:[grid-template-columns:minmax(0,_1fr)_36px_max-content_30px]`,
    String.raw`[@container_headerpreview_(width<=700px)]:[.fp-header-site_&]:[grid-template-columns:minmax(0,_1fr)_36px_36px_30px]`,
    String.raw`[@container_headerpreview_(width<=700px)]:[.fp-header-site_&]:gap-1.5`,
    String.raw`[@container_headerpreview_(width>1100px)]:[.fp-header-site_&]:gap-5`,
    String.raw`[@container_headerpreview_(700px<width<=1100px)]:[.fp-header-site_&]:gap-3.5`,
  ].join(" "),
  actions: "fp-header-actions hidden shrink-0 items-center gap-3 sm:flex",
  navWrap: [
    "fp-header-navWrap",
    String.raw`relative mt-6 [@container_headerpreview_(width<=1030px)]:hidden [.fp-header-site_&]:pt-0`,
    String.raw`[.fp-header-site_&]:[z-index:1] [.fp-header-site_&]:block [.fp-header-site_&]:max-w-[1920px]`,
    String.raw`[.fp-header-site_&]:mx-auto [.fp-header-site_&]:my-0 [.fp-header-site_&::before]:absolute`,
    String.raw`[.fp-header-site_&::before]:[z-index:-1] [.fp-header-site_&::before]:top-3 [.fp-header-site_&::before]:right-[-12px]`,
    String.raw`[.fp-header-site_&::before]:bottom-[-12px] [.fp-header-site_&::before]:left-3`,
    String.raw`[.fp-header-site_&::before]:bg-surface [.fp-header-site_&::before]:[content:none]`,
    String.raw`[.fp-header-site_&::before]:rounded-ui [.fp-header-site_&::before]:border`,
    String.raw`[.fp-header-site_&::before]:border-solid [.fp-header-site_&::before]:border-neutral-600`,
    String.raw`[.fp-header-site_&::after]:absolute [.fp-header-site_&::after]:top-1.5 [.fp-header-site_&::after]:right-[-6px]`,
    String.raw`[.fp-header-site_&::after]:bottom-[-6px] [.fp-header-site_&::after]:left-1.5`,
    String.raw`[.fp-header-site_&::after]:bg-surface-raised [.fp-header-site_&::after]:[z-index:-1]`,
    String.raw`[.fp-header-site_&::after]:[content:none] [.fp-header-site_&::after]:rounded-ui`,
    String.raw`[.fp-header-site_&::after]:border [.fp-header-site_&::after]:border-solid`,
    String.raw`[.fp-header-site_&::after]:border-neutral-600`,
  ].join(" "),
  shortcutDock: [
    "fp-header-shortcutDock",
    String.raw`[grid-template-columns:repeat(6,_minmax(0,_1fr))] flex justify-between items-stretch max-w-[none] pt-[3px] pb-0`,
    String.raw`overflow-x-auto [scrollbar-width:none] px-0 mx-auto my-0 gap-0 [&::-webkit-scrollbar]:hidden`,
    String.raw`[.fp-header-site_&]:pt-0`,
  ].join(" "),
  dockItem: [
    "fp-header-dockItem",
    String.raw`flex flex-col items-center justify-center min-w-0 min-h-12 text-muted bg-transparent`,
    String.raw`[transition:color_140ms_ease,_background_140ms_ease] py-[5px] rounded-ui border-0 border-none`,
    String.raw`border-[color:currentColor] gap-[5px] [@container_headerpreview_(width>700px)]:px-2.5`,
    String.raw`[@container_headerpreview_(width<=700px)]:px-0.5 motion-reduce:[transition:none]`,
    String.raw`[@container_headerpreview_(width>700px)]:[&_>_span]:text-[length:11px] [&_>_span]:leading-[1.2]`,
    String.raw`[&_>_span]:font-medium [&_>_span]:whitespace-nowrap`,
    String.raw`[@container_headerpreview_(width<=700px)]:[&_>_span]:text-[length:9px] [&[aria-current]]:text-cream`,
    String.raw`[&[aria-current]]:bg-surface-raised`,
    String.raw`[&:focus-visible]:[outline-offset:-2px] [.fp-header-shortcutDock_&]:relative`,
    String.raw`[.fp-header-shortcutDock_&]:[flex:1_0_auto] [.fp-header-shortcutDock_&]:flex-row [.fp-header-shortcutDock_&]:min-h-9`,
    String.raw`[.fp-header-shortcutDock_&]:bg-transparent [.fp-header-shortcutDock_&]:text-muted [.fp-header-shortcutDock_&]:px-3`,
    String.raw`[.fp-header-shortcutDock_&]:py-2 [.fp-header-shortcutDock_&]:border-0`,
    String.raw`[.fp-header-shortcutDock_&]:border-none [.fp-header-shortcutDock_&]:border-[color:currentColor]`,
    String.raw`[.fp-header-site_&_>_svg]:w-4.5 [.fp-header-site_&_>_svg]:h-4.5 [.fp-header-site_&_>_svg]:text-accent`,
    String.raw`[.fp-header-shortcutDock_&_>_span]:text-[length:12px]`,
    String.raw`[.fp-header-shortcutDock_&_>_span]:font-normal [.fp-header-shortcutDock_&_>_span]:leading-[20px]`,
    String.raw`[.fp-header-shortcutDock_&_>_svg]:hidden`,
    String.raw`[.fp-header-shortcutDock_&[aria-current]]:text-accent`,
    String.raw`[.fp-header-shortcutDock_&[aria-current]]:bg-transparent`,
    String.raw`[.fp-header-site_&[aria-current]_>_svg]:text-accent`,
    String.raw`[.fp-header-site_.fp-header-shortcutDock_&_>_span]:text-[length:14px]`,
    String.raw`[.fp-header-site_.fp-header-shortcutDock_&_>_span]:leading-[20px]`,
    String.raw`[.fp-header-shortcutDock_.fp-header-dockItem_+_&::before]:[content:""]`,
    String.raw`[.fp-header-shortcutDock_.fp-header-dockItem_+_&::before]:absolute`,
    String.raw`[.fp-header-shortcutDock_.fp-header-dockItem_+_&::before]:left-0`,
    String.raw`[.fp-header-shortcutDock_.fp-header-dockItem_+_&::before]:top-[calc(50%_-_6px)]`,
    String.raw`[.fp-header-shortcutDock_.fp-header-dockItem_+_&::before]:h-3`,
    String.raw`[.fp-header-shortcutDock_.fp-header-dockItem_+_&::before]:w-[1px]`,
    String.raw`[.fp-header-shortcutDock_.fp-header-dockItem_+_&::before]:[background:#f6efe523]`,
    String.raw`[.fp-header-shortcutDock_&[aria-current]::after]:[box-shadow:0_0_6px_currentColor]`,
    String.raw`[.fp-header-shortcutDock_&[aria-current]::after]:[content:""]`,
    String.raw`[.fp-header-shortcutDock_&[aria-current]::after]:absolute [.fp-header-shortcutDock_&[aria-current]::after]:bottom-0`,
    String.raw`[.fp-header-shortcutDock_&[aria-current]::after]:left-[calc(50%_-_16px)]`,
    String.raw`[.fp-header-shortcutDock_&[aria-current]::after]:w-8 [.fp-header-shortcutDock_&[aria-current]::after]:h-[1px]`,
    String.raw`[.fp-header-shortcutDock_&[aria-current]::after]:[background:currentColor]`,
  ].join(" "),
  iconButton: [
    "fp-header-iconButton",
    String.raw`inline-flex items-center justify-center w-7.5 h-9.5 bg-transparent [color:#f6efe5] shrink-0 p-0`,
    String.raw`[.fp-header-topRow_&:not(:hover)]:text-muted`,
    String.raw`rounded-ui border-0 border-none border-[color:currentColor]`,
    String.raw`[&:hover]:[color:var(--header-hover-color,var(--color-accent))] [.fp-header-mobileMenu_&]:w-9 [.fp-header-mobileMenu_&]:h-9`,
    String.raw`[.fp-header-site_.fp-header-header_&]:h-9`,
  ].join(" "),
  brand: [
    "fp-header-brand",
    String.raw`flex items-center bg-transparent [color:#f6efe5] text-left p-0 border-0 border-none border-[color:currentColor]`,
    String.raw`[@container_headerpreview_(width>580px)]:gap-2.5 [@container_headerpreview_(width<=580px)]:gap-[7px]`,
    String.raw`[@container_headerpreview_(width<=700px)]:[.fp-header-site_&]:[grid-column:1]`,
    String.raw`[.fp-header-site_.fp-header-topRow_&]:shrink-0`,
    String.raw`[@container_headerpreview_(width<=999px)]:[.fp-header-site_.fp-header-topRow_&]:mr-auto`,
  ].join(" "),
  brandName: [
    "fp-header-brandName",
    String.raw`[@container_headerpreview_(width>350px)]:text-[length:20px] whitespace-nowrap font-medium tracking-[-0.025em] flex`,
    String.raw`items-center leading-[1.3] gap-1.5 [@container_headerpreview_(width<=580px)]:w-5.5`,
    String.raw`[@container_headerpreview_(width<=580px)]:h-[27px] [@container_headerpreview_(width<=350px)]:text-[length:17px]`,
    String.raw`[.fp-header-site_&]:w-auto [.fp-header-site_&]:h-auto [.fp-header-site_&]:text-[length:20px]`,
    String.raw`[.fp-header-site_&]:leading-[26px]`,
  ].join(" "),
  inlineNavigation: [
    "fp-header-inlineNavigation",
    String.raw`flex items-center justify-evenly gap-2.5 [.fp-header-site_&]:justify-evenly [.fp-header-site_&]:gap-3`,
    String.raw`[@container_headerpreview_(width<=1200px)]:[.fp-header-site_&]:hidden`,
    String.raw`[@container_headerpreview_(width>999px)]:[.fp-header-site_.fp-header-topRow_&]:flex`,
    String.raw`[.fp-header-site_.fp-header-topRow_&]:[flex:1] [.fp-header-site_.fp-header-topRow_&]:justify-center`,
    String.raw`[@container_headerpreview_(width>1100px)]:[.fp-header-site_.fp-header-topRow_&]:gap-5.5`,
    String.raw`[@container_headerpreview_(width<=1100px)]:[.fp-header-site_.fp-header-topRow_&]:gap-3.5`,
    String.raw`[@container_headerpreview_(width<=999px)]:[.fp-header-site_.fp-header-topRow_&]:hidden`,
  ].join(" "),
  searchTrigger: [
    "fp-header-searchTrigger",
    String.raw`[@container_headerpreview_(width>1200px)]:[.fp-header-site_&]:[grid-column:3] [.fp-header-site_&]:[grid-row:1]`,
    String.raw`[.fp-header-site_&]:w-9 [.fp-header-site_&]:h-9`,
    String.raw`[@container_headerpreview_(width<=1200px)]:[.fp-header-site_&]:[grid-column:2]`,
    String.raw`[.fp-header-site_.fp-header-topRow_&]:inline-flex [.fp-header-site_.fp-header-topRow_&]:shrink-0`,
    String.raw`[.fp-header-site_.fp-header-topRow_&]:w-9 [.fp-header-site_.fp-header-topRow_&]:h-9`,
  ].join(" "),
  menuTrigger: [
    "fp-header-menuTrigger",
    String.raw`[@container_headerpreview_(width>580px)]:w-5.5 [@container_headerpreview_(width<=580px)]:[grid-column:3]`,
    String.raw`[@container_headerpreview_(width<=580px)]:[grid-row:1] [@container_headerpreview_(width<=580px)]:w-7.5`,
    String.raw`[@container_headerpreview_(width<=580px)]:[.fp-header-site_&]:w-7.5`,
    String.raw`[@container_headerpreview_(width>1200px)]:[.fp-header-site_&]:hidden`,
    String.raw`[@container_headerpreview_(width<=1200px)]:[.fp-header-site_&]:inline-flex`,
    String.raw`[@container_headerpreview_(width<=1200px)]:[.fp-header-site_&]:[grid-row:1]`,
    String.raw`[@container_headerpreview_(width<=1200px)]:[.fp-header-site_&]:[grid-column:4]`,
    String.raw`[@container_headerpreview_(width>999px)]:[.fp-header-site_.fp-header-topRow_&]:hidden`,
    String.raw`[@container_headerpreview_(width<=999px)]:[.fp-header-site_.fp-header-topRow_&]:inline-flex`,
    String.raw`[@container_headerpreview_(width<=999px)]:[.fp-header-site_.fp-header-topRow_&]:w-9`,
    String.raw`[@container_headerpreview_(width<=999px)]:[.fp-header-site_.fp-header-topRow_&]:h-9`,
  ].join(" "),
  mobileMenu: [
    "fp-header-mobileMenu absolute inset-x-0 top-[var(--header-primary-height)] z-[2] flex h-[calc(100dvh_-_var(--header-primary-height))] flex-col overflow-hidden bg-ink pb-[env(safe-area-inset-bottom)]",
    "data-[state=closed]:hidden",
    "motion-safe:[clip-path:inset(0)] motion-safe:transition-[opacity,translate,clip-path,display] motion-safe:transition-discrete motion-safe:duration-150 motion-safe:ease-out",
    "motion-safe:starting:opacity-0 motion-safe:starting:-translate-y-1.5 motion-safe:starting:[clip-path:inset(6px_0_0)]",
    "motion-safe:data-[state=closed]:opacity-0 motion-safe:data-[state=closed]:-translate-y-1.5 motion-safe:data-[state=closed]:[clip-path:inset(6px_0_0)] motion-safe:data-[state=closed]:duration-100",
  ].join(" "),
  mobileLink: [
    "glass-surface glass-panel backdrop-filter-none [--glass-sheen:3%]",
    "flex h-full min-h-12 w-full flex-wrap content-center items-center gap-x-1.5 gap-y-1 rounded-ui px-3 py-2 text-left text-base leading-5 font-medium",
    "hover:border-muted/50 hover:text-white focus-visible:-outline-offset-2 aria-[current=page]:border-accent/40 aria-[current=page]:bg-surface-raised aria-[current=page]:text-accent",
  ].join(" "),
  phoneAccounts: "fp-header-phoneAccounts page-container grid auto-cols-fr grid-flow-col gap-2.5",
  accountLink: "inline-flex min-h-9 items-center justify-center whitespace-nowrap rounded-ui border border-transparent py-[7px] text-sm leading-5",
  signUpLink: [
    "fp-header-login bg-transparent px-[13px] text-cream",
    "[.fp-header-topRow_&]:text-muted [.fp-header-topRow_&:hover]:text-white",
    "[.fp-header-phoneAccounts_&]:border-line [.fp-header-phoneAccounts_&:hover]:opacity-75",
  ].join(" "),
  signInLink: [
    "fp-header-signup px-5 font-medium text-ink [background:var(--gradient-accent)]",
    "[.fp-header-actions_&]:min-h-8 [.fp-header-actions_&]:px-3.5 [.fp-header-actions_&]:py-[5px]",
    "[transition:opacity_var(--duration-action)_var(--ease-action)] hover:opacity-[var(--opacity-action-hover)]",
  ].join(" "),
} as const;
