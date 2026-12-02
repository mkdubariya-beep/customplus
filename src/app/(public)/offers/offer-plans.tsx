// PURPOSE: Shows the challenge plans available in the local firm catalog.
// INPUTS/OUTPUTS: Reads program snapshots and renders linked cards with fees and billing terms.
// DEPENDS ON: The program catalog, Next.js Image, Card, Button, and theme tokens.
// USED BY: The Home and Offers pages.
// NOTES: Prices are catalog snapshots. The cards link to the firm challenge details.

import Image from "next/image";
import { Button } from "@/components/ui/core/button";
import { Card } from "@/components/ui/core/card";
import { programs } from "../prop-firms/programs";

export function OfferPlans() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {programs.map(program => (
        <li key={program.slug} className="min-w-0">
          <Card className="flex h-full flex-col gap-4">
            <div className="flex items-start gap-3 sm:min-h-14">
              <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-ui border border-line bg-ink font-semibold text-accent">
                {program.logo ? (
                  <Image src={program.logo} alt="" width={40} height={40} className="size-full object-contain p-1" />
                ) : <span aria-hidden="true">{program.firm[0]}</span>}
              </span>
              <div className="min-w-0">
                <h3 className="text-base leading-tight">{program.firm}</h3>
                <p className="mt-1 text-xs text-muted">{program.plan} · {program.account}</p>
              </div>
            </div>
            <dl className="flex-1 space-y-1 border-t border-line pt-3">
              <dt className="text-xs text-muted">Challenge fee</dt>
              <dd className="text-xl font-semibold text-accent tabular-nums">{program.fee}</dd>
              <dd className="text-xs text-muted">{program.billing}</dd>
            </dl>
            <Button href={`/prop-firms/${program.slug}/challenges`} variant="outline" arrow={false} className="w-full">View challenge</Button>
          </Card>
        </li>
      ))}
    </ul>
  );
}
