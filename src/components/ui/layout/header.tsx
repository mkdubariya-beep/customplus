// PURPOSE: Render the branded site header with shared desktop and mobile navigation, search, and account controls.
// INPUTS/OUTPUTS: The session, firm profiles, and SiteFrame state determine navigation and account controls.
// DEPENDS ON: Next.js navigation and logo assets, SiteFrame, HeaderCurtain, account and search controls, and Radix DropdownMenu.
// USED BY: PublicFrame and StaffNavigation.
// NOTES: Mobile expands one primary panel at a time and shares its links and feature card with desktop.

"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import { tw } from "@/styles/tw";
import { siteNavigationItems, useSiteFrame } from "./frame";
import { HeaderSearch } from "./search-popup";
import { HeaderAccountMenu, type HeaderAccount } from "./header-account-menu";
import { getHeaderPanels, HeaderCurtain, HeaderPanelContent, isHeaderPanel, isHeaderSectionActive, primaryNavigation, type HeaderPanelLabel } from "./header-curtain";
import { SocialLinks } from "./social-links";
import { Icon } from "@/components/ui/core/icon";

export type HeaderMenuItem = {
  label: string;
  description: string;
  destination?: string;
  icon?: ComponentProps<typeof Icon>["name"];
};

export function HeaderDropdown({ label, items, section, open, onOpenChange, onNavigate, triggerClassName }: {
  label: string;
  items: HeaderMenuItem[];
  section: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (section: string) => void;
  triggerClassName?: string;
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
      <DropdownMenu.Trigger ref={trigger} className={triggerClassName ?? tw(s.bridgeNavButton)}
        data-active={items.some(({ destination, label }) => (
          (destination ?? label) === section || (destination?.startsWith("/") && section.startsWith(destination + "/"))
        )) || undefined}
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
              <span className={tw(s.dropdownLabel, item.icon && "inline-flex items-center gap-2")}>
                {item.icon && <Icon name={item.icon} />}
                {item.label}
              </span>
              <span className={tw("sr-only")} id={`${id}-${index}`}>{item.description}</span>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

const shortcuts = [
  "Home",
  "Prop firm payouts",
  "Rule changes tracker",
  "Funded account giveaway",
  "Compare prop firms",
  "Coupon codes",
  "Position size calculator",
];

const primaryLabels = new Set<string>(primaryNavigation.map(({ label }) => label));
const mobileGroups = [
  { label: "Quick links", items: shortcuts.slice(1) },
  {
    label: "More topics",
    items: siteNavigationItems.map(({ label }) => label).filter(label => !primaryLabels.has(label) && !shortcuts.includes(label)),
  },
];

/** The shared Balanced header, navigation controls, and account links. */
export function SiteHeader({ account, firms }: { account: HeaderAccount | null; firms: { slug: string; name: string }[] }) {
  const pathname = usePathname();
  const { currentSection: section, navigate, mobileMenuOpen, setMobileMenuOpen } = useSiteFrame();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const panels = getHeaderPanels(firms);
  const openPanel = isHeaderPanel(openMenu) ? openMenu : null;
  const openCurtain = mobileMenuOpen ? "" : openPanel ?? "";
  const mobilePanel = mobileMenuOpen ? openPanel : null;
  const mobileMenuId = useId();
  const mobilePanelId = useId();
  const brandTrigger = useRef<HTMLButtonElement>(null);
  const mobileMenuTrigger = useRef<HTMLButtonElement>(null);
  const mobilePanelTriggers = useRef<Partial<Record<HeaderPanelLabel, HTMLButtonElement | null>>>({});

  useEffect(() => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
  }, [pathname, setMobileMenuOpen]);

  useEffect(() => {
    const trigger = mobileMenuTrigger.current;
    const header = trigger?.closest("header");
    if ((!mobileMenuOpen && !openCurtain) || !trigger || !header) return;

    const observer = new ResizeObserver(() => {
      const mobileVisible = trigger.getClientRects().length > 0;
      if (mobileMenuOpen && !mobileVisible) {
        setOpenMenu(null);
        setMobileMenuOpen(false);
        requestAnimationFrame(() => brandTrigger.current?.focus({ preventScroll: true }));
      }
      if (openCurtain && mobileVisible) setOpenMenu(null);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, [mobileMenuOpen, openCurtain, setMobileMenuOpen]);

  function closeNavigation() {
    setOpenMenu(null);
    setMobileMenuOpen(false);
  }

  function selectSection(item: string) {
    closeNavigation();
    navigate(item);
  }

  function finishMobileNavigation() {
    closeNavigation();
    mobileMenuTrigger.current?.focus();
  }

  function selectMobileSection(item: string) {
    finishMobileNavigation();
    navigate(item);
  }

  const brandControl = (
    <button ref={brandTrigger} type="button" className={tw(s.brand)} onClick={() => selectSection("Home")}
      aria-label="customplus home" title="Return to Home">
      <picture className="shrink-0">
        <source media="(min-width: 40rem)" srcSet="/customplus-logo.svg" width={150} height={40} />
        <Image src="/icon.svg" alt="" width={40} height={40} className="h-10 w-10 sm:w-[150px]" unoptimized />
      </picture>
    </button>
  );
  const navigationControl = (
    <HeaderCurtain panels={panels} section={section} open={openCurtain}
      onOpenChange={value => setOpenMenu(current => value || (current === "account" ? current : null))}
      className={tw(s.inlineNavigation)} triggerClassName={tw(s.bridgeNavButton)} />
  );
  const searchControl = (
    <HeaderSearch items={siteNavigationItems} keyboardShortcut triggerClassName={`${s.iconButton} ${s.searchTrigger}`}
      onNavigate={selectSection} onOpen={closeNavigation} />
  );
  const authLinks = (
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
            <section className="min-w-0">
              <h3 className="mb-2 text-xs leading-[18px] font-medium text-muted">Explore</h3>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <li>
                  <button type="button" className={s.mobileLink} onClick={() => selectMobileSection("Home")}
                    aria-current={section === "Home" ? "page" : undefined}>Home</button>
                </li>
                {primaryNavigation.map(item => {
                  const current = isHeaderSectionActive(item.label, section) ? "page" : undefined;
                  if ("href" in item) {
                    return (
                      <li key={item.label}>
                        <Link href={item.href} className={s.mobileLink} aria-current={current} onNavigate={finishMobileNavigation}>{item.label}</Link>
                      </li>
                    );
                  }
                  const { label } = item;
                  return (
                    <li key={label}>
                      <button type="button" className={tw(s.mobileLink, s.mobilePanelTrigger)}
                        ref={trigger => { mobilePanelTriggers.current[label] = trigger; }}
                        aria-expanded={mobilePanel === label} aria-controls={mobilePanelId} aria-current={current}
                        onClick={() => setOpenMenu(currentMenu => currentMenu === label ? null : label)}>
                        <span>{label}</span><Icon name="down" />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div id={mobilePanelId} role="region" aria-label={mobilePanel ?? undefined} hidden={!mobilePanel}>
                {mobilePanel && (
                  <div className="mt-3 grid gap-4">
                    <HeaderPanelContent panel={panels[mobilePanel]} onNavigate={finishMobileNavigation} />
                  </div>
                )}
              </div>
            </section>
            {mobileGroups.map(({ label, items }) => (
              <section key={label} className="min-w-0">
                <h3 className="mb-2 text-xs leading-[18px] font-medium text-muted">{label}</h3>
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {items.map(item => (
                    <li key={item}>
                      <button type="button" className={s.mobileLink} onClick={() => selectMobileSection(item)}
                        aria-current={section === item ? "page" : undefined}>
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
      {!account && (
        <div className="shrink-0 border-t border-line bg-ink py-3 sm:hidden">
          <div className={s.phoneAccounts}>{authLinks}</div>
        </div>
      )}
    </div>
  );

  return (
    <header className={tw(s.header)} data-site-header="balanced" data-mobile-menu-open={mobileMenuOpen || undefined}
      onKeyDown={event => {
        if (!mobileMenuOpen || event.key !== "Escape" || event.defaultPrevented) return;
        event.preventDefault();
        if (mobilePanel) {
          setOpenMenu(null);
          mobilePanelTriggers.current[mobilePanel]?.focus();
          return;
        }
        finishMobileNavigation();
      }}>
      <div className={tw("mx-auto w-full max-w-[var(--content-width)] px-[var(--header-gutter)]")}>
        <div className={tw(s.topRow)} data-testid="header-first-row">
          {brandControl}
          {navigationControl}
          {searchControl}
          {account ? (
            <HeaderAccountMenu account={account} open={openMenu === "account"} onOpenChange={open => {
              if (open) setMobileMenuOpen(false);
              setOpenMenu(current => open ? "account" : current === "account" ? null : current);
            }} />
          ) : <div className={s.actions}>{authLinks}</div>}
          <button ref={mobileMenuTrigger} type="button" className={tw(s.iconButton, s.menuTrigger)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} aria-controls={mobileMenuId}
            onClick={() => {
              setOpenMenu(null);
              setMobileMenuOpen(!mobileMenuOpen);
            }}>
            <Icon name={mobileMenuOpen ? "close" : "menu"} />
          </button>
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
    "[--header-primary-height:4rem]",
    String.raw`[@container_headerpreview_(width>999px)]:[--header-primary-height:4.5rem]`,
    String.raw`[@container_headerpreview_(width>1030px)]:pt-6 [@container_headerpreview_(width>1030px)]:pb-7`,
    String.raw`[@container_headerpreview_(width>1030px)]:px-7 relative`,
    String.raw`[@container_headerpreview_(580px<width<=1030px)]:p-5.5 [@container_headerpreview_(350px<width<=580px)]:px-4`,
    String.raw`[@container_headerpreview_(350px<width<=580px)]:py-4.5`,
    String.raw`[@container_headerpreview_(width<=580px)]:[background-image:none] [@container_headerpreview_(width<=350px)]:px-3`,
    String.raw`[@container_headerpreview_(width<=350px)]:py-3.5 [.fp-header-viewport_&]:sticky [.fp-header-viewport_&]:top-[var(--staff-bar-height)]`,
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
  iconButton: [
    "fp-header-iconButton",
    String.raw`inline-flex items-center justify-center w-7.5 h-9.5 bg-transparent text-cream shrink-0 p-0`,
    String.raw`[.fp-header-topRow_&:not(:hover)]:text-muted`,
    String.raw`rounded-ui border-0 border-none border-[color:currentColor]`,
    String.raw`[&:hover]:[color:var(--header-hover-color,var(--color-accent))] [.fp-header-mobileMenu_&]:w-9 [.fp-header-mobileMenu_&]:h-9`,
  ].join(" "),
  brand: [
    "fp-header-brand",
    String.raw`flex min-h-11 min-w-11 items-center bg-transparent p-0 border-0 border-none`,
    String.raw`[@container_headerpreview_(width<=700px)]:[.fp-header-site_&]:[grid-column:1]`,
    String.raw`[.fp-header-site_.fp-header-topRow_&]:shrink-0`,
    String.raw`[@container_headerpreview_(width<=999px)]:[.fp-header-site_.fp-header-topRow_&]:mr-auto`,
  ].join(" "),
  inlineNavigation: [
    "fp-header-inlineNavigation",
    "flex items-center justify-evenly",
    String.raw`[@container_headerpreview_(width<=1200px)]:[.fp-header-site_&]:hidden`,
    String.raw`[@container_headerpreview_(width>999px)]:[.fp-header-site_.fp-header-topRow_&]:flex`,
    String.raw`[.fp-header-site_.fp-header-topRow_&]:[flex:1] [.fp-header-site_.fp-header-topRow_&]:justify-center`,
    String.raw`[@container_headerpreview_(width<=999px)]:[.fp-header-site_.fp-header-topRow_&]:hidden`,
  ].join(" "),
  searchTrigger: [
    "fp-header-searchTrigger",
    String.raw`[@container_headerpreview_(width>1200px)]:[.fp-header-site_&]:[grid-column:3] [.fp-header-site_&]:[grid-row:1]`,
    String.raw`[@container_headerpreview_(width<=1200px)]:[.fp-header-site_&]:[grid-column:2]`,
    String.raw`[.fp-header-site_.fp-header-topRow_&]:inline-flex [.fp-header-site_.fp-header-topRow_&]:shrink-0`,
    String.raw`[.fp-header-site_.fp-header-topRow_&]:size-11`,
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
    String.raw`[@container_headerpreview_(width<=999px)]:[.fp-header-site_.fp-header-topRow_&]:size-11`,
  ].join(" "),
  mobileMenu: [
    "fp-header-mobileMenu absolute inset-x-0 top-[var(--header-primary-height)] z-[2] flex h-[calc(100dvh_-_var(--header-primary-height)_-_var(--staff-bar-height))] flex-col overflow-hidden bg-ink pb-[env(safe-area-inset-bottom)]",
    "data-[state=closed]:hidden",
    "motion-safe:[clip-path:inset(0)] motion-safe:transition-[opacity,translate,clip-path,display] motion-safe:transition-discrete motion-safe:duration-150 motion-safe:ease-out",
    "motion-safe:starting:opacity-0 motion-safe:starting:-translate-y-2 motion-safe:starting:[clip-path:inset(8px_0_0)]",
    "motion-safe:data-[state=closed]:opacity-0 motion-safe:data-[state=closed]:-translate-y-2 motion-safe:data-[state=closed]:[clip-path:inset(8px_0_0)]",
  ].join(" "),
  mobileLink: [
    "glass-surface glass-panel backdrop-filter-none [--glass-sheen:3%]",
    "flex h-full min-h-12 w-full flex-wrap content-center items-center gap-x-1.5 gap-y-1 rounded-ui px-3 py-2 text-left text-base leading-5 font-medium",
    "hover:border-muted/50 hover:text-white focus-visible:-outline-offset-2 aria-[current=page]:border-accent/40 aria-[current=page]:bg-surface-raised aria-[current=page]:text-accent",
  ].join(" "),
  mobilePanelTrigger: "justify-between aria-expanded:border-accent/40 aria-expanded:text-accent [&_svg]:size-4 [&[aria-expanded=true]_svg]:rotate-180",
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
