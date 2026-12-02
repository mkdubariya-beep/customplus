// PURPOSE: Render the standalone customplus authentication screens in a shared split layout.
// INPUTS/OUTPUTS: A sign-in, registration or verification page renders in the responsive form column.
// DEPENDS ON: Next.js Link, the theme tokens and the shared Icon and ShinyText components.
// USED BY: /login, /signup and /verify-email.
// NOTES: The desktop benefits column stays hidden on smaller screens and the form caps at 416px.
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/core/icon";
import { ShinyText } from "@/components/ui/core/shiny-text";

const accountBenefits = [
  { label: "Favorites", description: "Save firms to your shortlist.", icon: "heart" },
  { label: "Comparisons", description: "Review plans side by side.", icon: "columns" },
  { label: "Offers", description: "Find discounts and coupon codes.", icon: "tag" },
] as const;

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="grid min-h-dvh lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <section aria-labelledby="account-title"
        className="w-[calc(100%-2*var(--gutter))] min-w-0 max-w-[26rem] place-self-center py-8 sm:py-12 lg:col-start-2 lg:row-start-1 lg:py-8">
        <div className="mb-6">
          <Link href="/" className="inline-flex min-h-9 items-center gap-2 rounded-full border border-line bg-surface px-3 text-muted hover:border-muted/50 hover:text-white">
            <Icon name="left" />
            Back to Home
          </Link>
        </div>
        {children}
      </section>

      <section aria-labelledby="account-brand-title"
        className="relative isolate hidden items-center justify-center overflow-hidden bg-ink bg-linear-to-br from-accent-start/14 via-ink to-accent-end/20 px-[clamp(2rem,5vw,6rem)] py-8 lg:col-start-1 lg:row-start-1 lg:flex">
        <div aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--color-accent)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-accent)_1px,transparent_1px)] bg-size-[3rem_3rem] opacity-10 mask-[radial-gradient(ellipse_at_top_left,black,transparent_80%)]" />
        <div className="w-full max-w-md">
          <p className="text-xl font-medium tracking-tight text-cream">customplus</p>
          <h2 id="account-brand-title" className="mt-6 text-balance text-[length:var(--text-display)] leading-tight text-cream">
            Your prop firm research,{" "}
            <ShinyText text="in one place." color="var(--color-accent-start)" />
          </h2>
          <p className="mt-3 max-w-sm text-pretty text-[length:1rem] leading-6 text-muted">
            A customplus account helps you pick up where you left off.
          </p>
          <dl className="mt-7 grid grid-cols-3 divide-x divide-accent/15 border-t border-accent/20 pt-4">
            {accountBenefits.map(({ label, description, icon }) => (
              <div key={label} className="min-w-0 px-3 first:pl-0 last:pr-0">
                <dt className="flex items-center gap-2 font-medium leading-5 text-accent">
                  <Icon name={icon} />
                  {label}
                </dt>
                <dd className="mt-1.5 text-[length:var(--text-small)] leading-5 text-muted">{description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}
