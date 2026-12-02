// PURPOSE: Display and update a member's saved state on a public firm profile.
// INPUTS/OUTPUTS: A catalog slug produces a sign-in link or a database-backed save control.
// DEPENDS ON: The public catalog, Better Auth request access, Prisma and the saved-firm server action.
// USED BY: The public prop firm profile actions.
// NOTES: Only a verified member's own saved state is read from Prisma.
import Link from "next/link";
import { setFirmSaved } from "@/app/(members)/account/saved-firm-actions";
import { programs } from "@/app/(public)/prop-firms/programs";
import { Button } from "@/components/ui/core/button";
import { Icon } from "@/components/ui/core/icon";
import { currentUser } from "@/lib/access";
import { db } from "@/lib/db";

const control = "inline-flex size-9 shrink-0 items-center justify-center rounded-ui border-0 px-0 py-0 text-muted [&:hover]:text-cream [@media(pointer:coarse)]:size-11";
const heart = "size-5! [.button:hover_&]:[transform:none]";

export async function SaveFirmButton({ slug }: { slug: string }) {
  const program = programs.find((firm) => firm.slug === slug);
  if (!program) return null;

  const user = await currentUser();
  if (!user?.emailVerified) {
    const label = user ? `Verify your email to save ${program.firm}` : `Sign in to save ${program.firm}`;
    return (
      <Link className={control} href={user ? "/verify-email" : "/login"} title={label} aria-label={label}>
        <Icon name="heart" className={heart} />
      </Link>
    );
  }

  const saved = Boolean(await db().savedFirm.findUnique({
    where: { userId_firmSlug: { userId: user.id, firmSlug: slug } },
    select: { firmSlug: true },
  }));
  return (
    <form action={setFirmSaved.bind(null, slug, !saved)} className="shrink-0">
      <Button type="submit" variant="text" className={control} aria-pressed={saved}
        aria-label={`Save firm ${program.firm}`} title={saved ? `Remove ${program.firm} from saved firms` : `Save ${program.firm}`}>
        <Icon name="heart" className={`${heart} ${saved ? "text-accent [&_path]:fill-current" : ""}`} />
      </Button>
    </form>
  );
}
