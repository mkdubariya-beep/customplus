// PURPOSE: Stores the initial customplus updates and trading guides for the preview importer.
// INPUTS/OUTPUTS: Exports blogPosts and BlogPostPreview with stable slugs, covers, dates, and reading times.
// DEPENDS ON: The local photos in public/images/blog and the cited official program documents.
// USED BY: The preview database seeder.
// NOTES: Program scenarios and dollar amounts are illustrative. Existing guide slugs stay stable.

export type BlogPostPreview = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  publishedOn: string;
  dateLabel: string;
  readingMinutes: number;
  cover: { src: string; alt: string };
};

type ArticleSection = {
  id: string;
  title: string;
  paragraphs: string[];
  checklist?: string[];
};

type ArticleBody = {
  introduction: string;
  sections: ArticleSection[];
  references?: { label: string; href: string }[];
};

type ArticleDraft = Omit<BlogPostPreview, "dateLabel" | "readingMinutes"> & ArticleBody;

const articles: ArticleDraft[] = [
  {
    slug: "fundedpair-program-comparison",
    title: "customplus adds side-by-side program comparisons",
    category: "customplus updates",
    summary: "Compare challenge fees, loss limits, and payout terms for four programs in one table.",
    publishedOn: "2026-11-24",
    cover: {
      src: "/images/blog/compare-programs.jpg",
      alt: "A trader reviewing charts on two laptops in a blue-lit room",
    },
    introduction:
      "customplus’s comparison tool brings challenge terms from FTMO, FundedNext, The5ers, and Topstep into a single table. Choose two firms to review their account sizes, fees, rules, and payout requirements.",
    sections: [
      {
        id: "compare-programs",
        title: "Compare the terms side by side",
        paragraphs: [
          "Each column describes one program and account size. Use the fee and billing rows to check what each plan charges, then look at the evaluation targets and loss limits. The firm profiles link to the original program documents.",
        ],
      },
      {
        id: "find-offers",
        title: "Find challenge offers and discount codes",
        paragraphs: [
          "The Offers page lists the published challenge fees beside each account size. The discount section shows code availability. Check the firm’s official program terms before buying a challenge.",
        ],
      },
    ],
    references: [
      { label: "Compare prop firms", href: "/compare" },
      { label: "Browse offers and discounts", href: "/offers" },
    ],
  },
  {
    slug: "compare-prop-firm-programs",
    title: "How to compare prop firm programs",
    category: "Firm guides",
    summary: "A side-by-side checklist for comparing account rules, challenge fees, and what happens after you pass.",
    publishedOn: "2026-11-22",
    cover: {
      src: "/images/blog/compare-programs.jpg",
      alt: "A trader reviewing charts on two laptops in a blue-lit room",
    },
    introduction:
      "Two programs can advertise the same account size and give you very different rules to work within. Compare the exact plans you would sign up for, including the terms that take effect after an evaluation. A simple worksheet makes it easier to see where the differences matter.",
    sections: [
      {
        id: "choose-comparable-plans",
        title: "Compare the same type of plan",
        paragraphs: [
          "Write down the program name, market, account size, evaluation stages, and platform for each option. Check whether the account is simulated or live at each stage, and whether the available instruments or trading hours change after you pass.",
          "Use the firm's current program documentation or agreement for each row in your worksheet. Record the plan version so you can check the terms that apply to your purchase.",
        ],
      },
      {
        id: "compare-the-rules",
        title: "Put the trading rules side by side",
        paragraphs: [
          "Compare the profit target and the loss rules separately. With loss limits, record the dollar amount, the calculation basis, and when the floor moves. A fixed limit and a trailing limit can leave different room for a pullback even when they start the same distance from the account balance.",
        ],
        checklist: [
          "Daily and overall loss limits, with the reset time and time zone.",
          "Minimum trading days, consistency requirements, and position limits.",
          "Restrictions on news, overnight holdings, weekends, and trading methods.",
        ],
      },
      {
        id: "calculate-the-cost",
        title: "Price the evaluation and the next stage",
        paragraphs: [
          "Record the initial charge, any recurring fee, and the cost to activate the next stage. If a plan renews monthly, make two columns for a one-cycle and a two-cycle evaluation. Include reset fees only in scenarios where a reset would actually be used.",
          "Treat a discount as a line item. Check what it applies to and whether a future renewal returns to the regular price. Keep any conditional refund separate from the amount you would pay up front.",
        ],
      },
      {
        id: "review-the-funded-terms",
        title: "Read the funded terms before deciding",
        paragraphs: [
          "For the funded stage, write down what makes a payout request eligible, what the program can approve per request, and how a withdrawal affects the remaining account balance or loss floor.",
          "The finished worksheet should make the trade-offs visible without needing a score. Highlight terms that conflict with your normal schedule or process. Mark missing information as a question to resolve before checkout.",
        ],
      },
    ],
    references: [
      { label: "FTMO trading objectives", href: "https://ftmo.com/en/trading-objectives/" },
      { label: "Topstep Trading Combine parameters", href: "https://help.topstep.com/en/articles/8284197-trading-combine-parameters" },
    ],
  },
  {
    slug: "how-drawdown-limits-work",
    title: "How drawdown limits work",
    category: "Trading rules",
    summary: "Learn how fixed and trailing loss floors behave, what counts toward them, and when they can move.",
    publishedOn: "2026-11-22",
    cover: {
      src: "/images/blog/drawdown-limits.jpg",
      alt: "Close-up of red and green candlesticks on a trading screen",
    },
    introduction:
      "A drawdown limit defines the lowest value a program allows your account to reach. The two details worth reading together are how the program sets that floor and how it measures the account against it.",
    sections: [
      {
        id: "fixed-and-trailing",
        title: "Fixed and trailing loss floors",
        paragraphs: [
          "A fixed floor stays at the level specified in the rules. Imagine a $50,000 account with a fixed $2,000 loss allowance. The floor is $48,000. If the account later rises to $51,000, the fixed floor stays at $48,000.",
          "A trailing floor can rise with a defined high-water mark. In an example with an uncapped $2,000 trail, a qualifying high of $51,000 raises the floor to $49,000. The rule may use an intraday high or a closing balance. Some plans also specify a level where the trail stops.",
        ],
      },
      {
        id: "balance-and-equity",
        title: "Balance, equity, and open trades",
        paragraphs: [
          "Balance typically reflects booked results. Equity reflects the current account value with open trades marked to market. If the rule checks equity, an open position can bring the account to the threshold before the trade closes.",
          "Read how the plan treats commissions, financing charges, and the exact boundary. A rule that triggers when equity touches the floor can behave differently from one that triggers only below it.",
        ],
      },
      {
        id: "update-and-reset",
        title: "Know when the floor updates",
        paragraphs: [
          "The schedule for updating a floor can differ from the schedule for enforcing it. A program can move its floor at the end of a session and monitor that new floor throughout the next session. A daily loss allowance may also reset separately in the firm's time zone.",
          "Before comparing programs, save the start balance, current floor, and next reset time from the official rules and dashboard. Review the daily and overall thresholds separately so you can tell which one is closer.",
        ],
      },
    ],
    references: [
      { label: "Topstep maximum loss limit", href: "https://help.topstep.com/en/articles/8284204-what-is-the-maximum-loss-limit" },
      { label: "FTMO trading objectives", href: "https://ftmo.com/en/trading-objectives/" },
    ],
  },
  {
    slug: "read-a-payout-policy",
    title: "What to check in a payout policy",
    category: "Funded accounts",
    summary: "Read eligibility, request limits, fees, and the effect of a withdrawal on the remaining account.",
    publishedOn: "2026-11-22",
    cover: {
      src: "/images/blog/payout-policy.jpg",
      alt: "A person reviewing paperwork beside banknotes and a laptop",
    },
    introduction:
      "A profit split tells you how proceeds are divided. The payout policy explains when you can submit a request, how much you can request, and what taking that amount would change. Work through the policy in that order.",
    sections: [
      {
        id: "when-you-can-request",
        title: "When a request becomes eligible",
        paragraphs: [
          "Find the rules for your account stage and plan. Check the first eligible request date, any required trading or profitable days, and how the program defines a qualifying day. If a consistency measure applies, record the period it uses and when that period restarts.",
          "Check the submission window and approval timeline separately. A stated processing time may start after approval, while the request window depends on the program's calendar. Look for verification or payment setup steps before the first request.",
        ],
      },
      {
        id: "what-you-can-receive",
        title: "How the request amount is calculated",
        paragraphs: [
          "Write down the minimum request, the per-request cap, the amount eligible for withdrawal, and the split. Confirm whether transfer charges are deducted from the approved amount and which delivery methods are available in your region.",
          "For a simplified example, assume a policy applies a 90% share to a $500 approved amount and then deducts a $15 transfer charge. The receipt would be $435 under those assumptions. Check the order of calculations in the actual agreement.",
        ],
      },
      {
        id: "after-the-payout",
        title: "What changes after a payout",
        paragraphs: [
          "Calculate the remaining balance and check it against the loss floor that will apply after the withdrawal. Read whether the program changes the floor, restarts a day count, or updates the account limits after the request.",
          "Keep a record of the version of the policy you used, the request date, and the approved amount. That makes it easier to review the next eligible date and reconcile the payment when it arrives.",
        ],
      },
    ],
    references: [
      { label: "Topstep payout policy", href: "https://help.topstep.com/en/articles/8284233-topstep-payout-policy" },
    ],
  },
  {
    slug: "prop-firm-challenge-costs",
    title: "How to compare challenge costs",
    category: "Firm guides",
    summary: "Compare what a challenge could cost across different timelines, including renewals, resets, and activation fees.",
    publishedOn: "2026-11-22",
    cover: {
      src: "/images/blog/challenge-costs.jpg",
      alt: "A calculator and pen on a printed financial report",
    },
    introduction:
      "The fee on a challenge page is the first number to collect. A useful comparison also accounts for recurring charges, the price of restarting, and fees that become due after an evaluation.",
    sections: [
      {
        id: "map-the-fees",
        title: "Map fees to the events that trigger them",
        paragraphs: [
          "Make a row for each fee and write down when it is charged. The event may be starting a challenge, renewing for another month, resetting progress, or activating a funded-stage account. Include any separate platform or data costs that apply to the plan.",
          "Notice which fees are alternatives. If a reset includes a new billing cycle, counting both the reset and the next renewal in the same scenario would overstate the total. Check the terms for the order and timing of each charge.",
        ],
      },
      {
        id: "compare-two-timelines",
        title: "Build two timelines",
        paragraphs: [
          "Work through a short evaluation and a longer one. For an example plan that charges $60 at the start of each month and $100 to activate after passing, the total is $160 if the trader finishes in the first billing cycle and $220 if they finish in the second. This example assumes no discounts, reset charges, or extra data fees.",
          "Compare those scenarios with the assumptions for another plan. List all amounts in the same currency and mark which totals include activation so each column describes the same outcome.",
        ],
      },
      {
        id: "record-refund-conditions",
        title: "Record discounts and refunds separately",
        paragraphs: [
          "Note whether a discount applies to the first purchase, later renewals, or an add-on. Write down the ordinary renewal price and the date at which it would be charged.",
          "If a program offers a conditional refund, record the event required to receive it and how it is paid. Compare the ordinary cash outlay first, then calculate the cost if the refund arrives.",
        ],
      },
    ],
  },
];

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export const blogPosts = articles.map(({ introduction, sections, references, ...details }) => {
  const text = [
    introduction,
    ...sections.flatMap(section => [section.title, ...section.paragraphs, ...(section.checklist ?? [])]),
  ].join(" ");

  const preview: BlogPostPreview = {
    ...details,
    dateLabel: dateFormat.format(new Date(details.publishedOn)),
    readingMinutes: Math.ceil(text.split(/\s+/).length / 200),
  };
  return { preview, introduction, sections, references };
});
