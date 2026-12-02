// PURPOSE: Display and manage the signed-in member's saved-firm shortlist.
// INPUTS/OUTPUTS: A verified session yields the member's catalog entries and removal forms.
// DEPENDS ON: The session guard, Prisma SavedFirm, the public firm catalog and themed Button and Icon.
// USED BY: The member overview and /account/saved-firms.
// NOTES: Entries are scoped to the current member and missing catalog slugs are skipped.
import Image from "next/image";
import Link from "next/link";
import { programs } from "@/app/(public)/prop-firms/programs";
import { Button } from "@/components/ui/core/button";
import { Icon } from "@/components/ui/core/icon";
import { requireUser } from "@/lib/access";
import { db } from "@/lib/db";
import { setFirmSaved } from "./saved-firm-actions";

export async function SavedFirms({ standalone = false }: { standalone?: boolean }) {
  const { id: userId } = await requireUser();
  const records = await db().savedFirm.findMany({
    where: { userId },
    select: { firmSlug: true },
    orderBy: [{ createdAt: "desc" }, { firmSlug: "asc" }],
  });
  const catalog = new Map<string, (typeof programs)[number]>(programs.map((program) => [program.slug, program]));
  const firms = records.flatMap(({ firmSlug }) => {
    const firm = catalog.get(firmSlug);
    return firm ? [firm] : [];
  });

  return (
    <section aria-labelledby="account-saved-firms" className="min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <h2 id="account-saved-firms" className="text-[length:var(--text-h2)] leading-tight">
          {standalone ? "Your shortlist" : "Saved firms"}
        </h2>
        {firms.length > 0 && <Button href="/prop-firms" variant="text" arrow={false}>Browse firms</Button>}
      </div>

      {firms.length > 0 ? (
        <ul className="mt-4 list-none divide-y divide-line border-t border-line p-0">
          {firms.map(({ slug, firm, logo, plan }) => (
            <li key={slug} className="flex min-w-0 items-center justify-between gap-3 py-3">
              <Link href={`/prop-firms/${slug}`} className="flex min-w-0 items-center gap-3 rounded-ui hover:text-accent">
                <Image src={logo} width={36} height={36} alt="" className="aspect-square size-9 shrink-0 rounded-ui object-contain" />
                <span className="min-w-0 wrap-anywhere">
                  <span className="block font-medium">{firm}</span>
                  <span className="block text-xs text-muted">{plan}</span>
                </span>
              </Link>
              <form action={setFirmSaved.bind(null, slug, false)} className="shrink-0">
                <Button type="submit" variant="text" className="px-1.5 text-xs text-muted"
                  aria-label={`Remove ${firm} from saved firms`}>
                  Remove
                </Button>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 border-t border-line pt-4">
          <span className="grid size-10 place-items-center rounded-ui bg-accent-start/10 text-accent">
            <Icon name="heart" className="size-5!" />
          </span>
          <div className="min-w-0">
            <h3 className="font-semibold">No saved firms yet</h3>
            <p className="mt-1 text-sm text-muted">Select the heart on a firm profile to save it here.</p>
            <Button href="/prop-firms" arrow={false} className="mt-3">Browse firms</Button>
          </div>
        </div>
      )}
    </section>
  );
}
