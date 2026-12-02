// PURPOSE: Owns the public site shell, section navigation state, and mobile menu state.
// INPUTS/OUTPUTS: Exports SiteFrame, useSiteFrame, homeSectionCopy, and siteNavigationItems. SiteFrame accepts route content, header, and footer.
// DEPENDS ON: Next.js navigation, React context and Suspense, ToastProvider, and styles/tw.ts.
// USED BY: PublicFrame, SiteHeader, HomepageContent, and ComponentGuide.
// NOTES: Favorite Firms opens the saved firms page in the member account. Topic actions without dedicated routes use Home.

"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, Suspense, useContext, useEffect, useState, type ReactNode } from "react";
import { tw } from "@/styles/tw";
import { ToastProvider } from "@/components/ui/core/toast";

export const homeSectionCopy: Record<string, string> = {
  Home: "Prop firm offers, comparisons, and news.",
  "Prop firms": "Explore firms and find your next opportunity.",
  Compare: "Compare challenge fees, rules, and payouts side by side.",
  News: "Read customplus updates and prop firm guides.",
  Education: "Build your understanding before your next trade.",
  Community: "A place for traders to connect and share perspectives.",
  Giveaways: "Explore funded account opportunities.",
  "Prop firm payouts": "Explore how firms handle trader payouts.",
  "Rule changes tracker": "Understand the rules before you trade.",
  "Funded account giveaway": "Explore funded account opportunities.",
  "Compare prop firms": "Bring your options together, side by side.",
  "Coupon codes": "Check available prop firm discount codes.",
  "Position size calculator": "Plan position sizes around your trading goals.",
  Offers: "Browse prop firm challenge offers and prices.",
  Challenges: "Find a challenge that suits your trading style.",
  "Trading Tools": "Your next decision starts with the right tools.",
  "Best Sellers": "Discover the most popular choices in your market.",
  Reviews: "Make room for a second opinion.",
  "Favorite Firms": "Keep your shortlist close at hand.",
  "Prop Firm Rules": "Know the rules before your next move.",
  Spreads: "A closer look at the cost of a trade.",
  Payouts: "Understand the path from performance to payout.",
};

export const siteNavigationItems = Object.entries(homeSectionCopy).map(([label, description]) => ({
  label,
  description,
}));

const destinations: Record<string, string | undefined> = {
  "Prop firms": "/prop-firms",
  Offers: "/offers",
  Compare: "/compare",
  News: "/blog",
  "Coupon codes": "/offers#discount-codes",
  "Compare prop firms": "/compare",
  "Favorite Firms": "/account/saved-firms",
};

type SiteFrameState = {
  homeSection: string;
  currentSection: string;
  navigate: (label: string) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
};

const SiteFrameContext = createContext<SiteFrameState | null>(null);

export function useSiteFrame() {
  const state = useContext(SiteFrameContext);
  if (!state) throw new Error("useSiteFrame must be used inside SiteFrame");
  return state;
}

// Isolate the query-dependent work so the rest of the shell is statically rendered.
function HomeSectionFromUrl({ onChange }: { onChange: (section: string) => void }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const section = params.get("section");
  const legacyShortcuts = params.has("shortcuts");

  useEffect(() => {
    onChange(pathname === "/" && section && Object.hasOwn(homeSectionCopy, section) ? section : "Home");
    if (legacyShortcuts) {
      const url = new URL(window.location.href);
      url.searchParams.delete("shortcuts");
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    }
  }, [pathname, section, legacyShortcuts, onChange]);

  return null;
}

export function SiteFrame({ header, footer, children }: { header: ReactNode; footer: ReactNode; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [homeSection, setHomeSection] = useState("Home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const routeRoot = `/${pathname.split("/")[1]}`;
  const currentSection = pathname === "/" ? homeSection
    : Object.keys(destinations).find(label => destinations[label] === pathname || destinations[label] === routeRoot) ?? "";

  function navigate(label: string) {
    const destination = destinations[label];
    if (destination) {
      router.push(destination);
      return;
    }
    if (pathname !== "/") {
      router.push(label === "Home" ? "/" : `/?section=${encodeURIComponent(label)}`);
      return;
    }

    if (label === "Home") {
      window.history.replaceState(null, "", "/");
    } else {
      const url = new URL(window.location.href);
      url.searchParams.set("section", label);
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <SiteFrameContext.Provider value={{ homeSection, currentSection, navigate, mobileMenuOpen, setMobileMenuOpen }}>
      <Suspense fallback={null}>
        <HomeSectionFromUrl onChange={setHomeSection} />
      </Suspense>
      <div className="fp-header-individualPage min-h-[100vh] bg-ink text-cream">
        <div className={tw(s.viewport)}>
          <div className={tw(s.site)}
            data-testid="tradeframe-header-page" data-header-layout="balanced">
            <ToastProvider>
              <a href="#main" inert={mobileMenuOpen} className="sr-only rounded-ui bg-cream p-2 text-ink focus:not-sr-only focus:fixed focus:z-[100] focus:top-2 focus:left-2">Skip to content</a>
              {header}
              <div inert={mobileMenuOpen}>
                <main id="main" tabIndex={-1} className="fp-header-pageBody min-w-0 min-h-[calc(100dvh_-_88px)]">
                  {children}
                </main>
                {footer}
              </div>
            </ToastProvider>
          </div>
        </div>
      </div>
    </SiteFrameContext.Provider>
  );
}

const s = {
  viewport: [
    "fp-header-viewport",
    String.raw`w-full [container-type:inline-size] [container-name:headerpreview] [box-shadow:none] mx-auto my-0`,
  ].join(" "),
  site: [
    "fp-header-site",
    String.raw`min-w-0 bg-ink text-cream`,
    String.raw`border border-solid border-line [&_svg]:w-5 [&_svg]:h-5 [&_svg]:shrink-0`,
    String.raw`[.fp-header-viewport_&]:min-h-[100vh] [.fp-header-viewport_&]:border-0`,
    String.raw`[.fp-header-viewport_&]:border-none [.fp-header-viewport_&]:border-[color:currentColor]`,
  ].join(" "),
} as const;
