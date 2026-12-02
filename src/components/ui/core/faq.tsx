// PURPOSE: Displays expandable questions and answers.
// INPUTS/OUTPUTS: Exports FAQ and partnerQuestions. Accepts question and answer pairs and an optional glass finish for answers.
// DEPENDS ON: Radix Accordion, icon.tsx, styles/tw.ts, and glass-surface.
// USED BY: Firm Overview, Firm Details, and the component guide.
// NOTES: Multiple answers may be open. Questions serve as Radix item values. The optional finish is applied inside each answer panel.

"use client";
import { tw } from "@/styles/tw";

import { Accordion } from "radix-ui";
import { Icon } from "./icon";

export const partnerQuestions = [
  {
    question: "Who is customplus for?",
    answer:
      "Independent creative practices, multidisciplinary teams, and people interested in connecting across design, culture, and place.",
  },
  {
    question: "Can I introduce my collective?",
    answer:
      "Of course. Choose “Joining the collective directory” and tell us about your focus, location, and the kinds of collaborations you’re looking for.",
  },
  {
    question: "Can I ask about a specific space?",
    answer:
      "Choose “Finding a space” and include the space name, preferred dates, group size, and any access requirements in your brief.",
  },
];

export function FAQ({
  items = partnerQuestions,
  glassAnswers = false,
}: {
  items?: { question: string; answer: string }[];
  glassAnswers?: boolean;
}) {
  return (
    <Accordion.Root type="multiple" className={tw("faq-list")}>
      {items.map((item) => (
        <Accordion.Item
          className={tw(styles.item)}
          value={item.question}
          key={item.question}
        >
          <Accordion.Header className={tw(styles.heading)}>
            <Accordion.Trigger className={tw(styles.trigger)}>
              {item.question}
              <Icon name="down" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="faq-content">
            <p className={glassAnswers ? styles.glassAnswer : undefined}>{item.answer}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}

const styles = {
  glassAnswer: "glass-surface rounded-ui px-3 py-2.5 [--glass-sheen:3%] [--glass-blur:6px]",
  item: [
    "faq",
    String.raw`[border-top-width:1px] [border-top-style:solid] [border-top-color:var(--color-line)] px-0 py-3 [&_p]:text-muted`,
    String.raw`[&_p]:text-[length:var(--text-body)] [&_p]:leading-[var(--line-body)] [&_p]:mt-3`,
  ].join(" "),
  heading: [
    "faq-heading",
    String.raw`font-sans text-[length:var(--text-body)] leading-[1.5] tracking-[normal] font-normal`,
  ].join(" "),
  trigger: [
    "faq-trigger",
    String.raw`flex items-center justify-between w-full bg-transparent text-left cursor-pointer min-h-10`,
    String.raw`text-[length:var(--text-body)] leading-[var(--line-body)] border-0 border-none border-[color:currentColor] gap-4`,
  ].join(" "),
} as const;
