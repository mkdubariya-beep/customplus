// PURPOSE: Defines the firm section routes and resolves program content for them.
// INPUTS/OUTPUTS: Exports section labels and slugs, a firm lookup, and the program's quick answers.
// DEPENDS ON: Next.js notFound and the local program catalog.
// USED BY: The firm layout, Overview page, and each firm section page.
// NOTES: Overview uses the base firm URL. The route table also limits which section URLs are generated.

import { notFound } from "next/navigation";
import { programs } from "../programs";

export const firmSections = [
  { segment: "details", label: "Firm Details" },
  { segment: null, label: "Overview" },
  { segment: "challenges", label: "Challenge accounts" },
  { segment: "offers", label: "Offers" },
] as const;

export type FirmProgram = (typeof programs)[number];

export function getProgram(slug: string): FirmProgram {
  const program = programs.find(program => program.slug === slug);
  if (!program) notFound();
  return program;
}

export function getProgramQuestions(program: FirmProgram) {
  return [
    {
      question: "What does the challenge cost?",
      answer: `The ${program.account} account costs ${program.fee}. ${program.billing}.`,
    },
    ...program.questions,
    { question: "When can I request a payout?", answer: program.payout },
  ];
}
