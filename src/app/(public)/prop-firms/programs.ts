// PURPOSE: Stores reviewed programs, trading availability, policy answers, and firm comparison facts.
// INPUTS/OUTPUTS: Exports program records, terms review dates, and the date of the comparison snapshot.
// DEPENDS ON: Each firm's official terms, the linked Trustpilot profiles, and bundled company flag images.
// USED BY: The homepage table, firm directory, profile routes, and site search.
// NOTES: Max allocation is the largest published starting account. Country exceptions cover the countries offered in the homepage filter.

export const reviewedOn = "2026-11-23";
export const comparisonReviewedOn = "2026-11-25";
export const reviewedDateLabel = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long", timeZone: "UTC",
}).format(new Date(reviewedOn));

export type ProgramAvailability = {
  instruments: readonly string[];
  assets: readonly string[];
  platforms: readonly string[];
  restrictedCountries: readonly string[];
  platformsByCountry?: Readonly<Record<string, readonly string[]>>;
};

export const programs = [
  {
    slug: "ftmo",
    logo: "/images/firms/ftmo.svg",
    comparison: {
      country: "Czechia", flag: "🇨🇿", startYear: 2015,
      rating: 4.8, reviews: 57_820, reviewUrl: "https://www.trustpilot.com/review/ftmo.com",
      maxAllocation: 200_000, allocationUrl: "https://ftmo.com/en/how-it-works/",
    },
    // https://ftmo.com/en/symbols
    // https://ftmo.com/en/faq/which-platforms-can-i-use-for-trading/
    // https://ftmo.com/en/faq/who-can-join-ftmo/
    availability: {
      instruments: ["CFD", "Crypto CFD"],
      assets: ["FX", "Indices", "Metals", "Energy", "Crypto", "Stocks"],
      platforms: ["MT5", "cTrader", "MT4", "TradingView"],
      restrictedCountries: ["AU", "US"],
    } satisfies ProgramAvailability,
    firm: "FTMO", plan: "FTMO Challenge", account: "$10,000", market: "Forex & CFDs", evaluation: "Two-step",
    fee: "€89", billing: "One-time fee",
    loss: "10% total", lossRule: "5% daily loss limit",
    share: "80% to start", payout: "Requests open 14 days after the first funded trade.",
    target: "10% in the challenge, then 5% in verification",
    minimumDays: "4 trading days per phase",
    evaluationNote: "Both phases have an unlimited trading period.",
    rulesUrl: null,
    termsUrl: "https://ftmo.com/en/2-step-challenge/",
    payoutUrl: "https://ftmo.com/faq/how-do-i-withdraw-my-profits/",
    feePolicyUrl: "https://ftmo.com/faq/is-the-entry-fee-refunded/",
    questions: [
      {
        question: "When is the challenge fee refunded?",
        answer: "FTMO returns the 2-Step purchase fee to the original payment method when you request your first reward withdrawal.",
      },
      {
        question: "Can the trader share increase?",
        answer: "The share can rise from 80% to 90% if you qualify for FTMO’s Scaling Plan or Premium Programme.",
      },
    ],
  },
  {
    slug: "fundednext",
    logo: "/images/firms/fundednext.svg",
    comparison: {
      country: "UAE", flag: "🇦🇪", startYear: 2022,
      rating: 4.5, reviews: 84_781, reviewUrl: "https://www.trustpilot.com/review/fundednext.com",
      maxAllocation: 200_000, allocationUrl: "https://help.fundednext.com/en/articles/17252927-stellar-1-step-account",
    },
    // FundedNext help center articles 8224087 (assets), 8224149 (platforms), 8020080 (countries), and 12673271 (US accounts).
    availability: {
      instruments: ["CFD", "Crypto CFD"],
      assets: ["FX", "Indices", "Metals", "Energy", "Crypto", "Stocks"],
      platforms: ["MT5", "Match Trader", "cTrader", "MT4"],
      restrictedCountries: [],
      platformsByCountry: { US: ["Match Trader"] },
    } satisfies ProgramAvailability,
    firm: "FundedNext", plan: "Stellar 1-Step", account: "$50,000", market: "Forex & CFDs", evaluation: "One-step",
    fee: "$329.99", billing: "One-time fee",
    loss: "6% total", lossRule: "Static limit · 3% daily loss limit",
    share: "80% to start", payout: "Requests every five business days on the funded account.",
    target: "10% of the starting balance",
    minimumDays: "2 trading days",
    evaluationNote: "At least one trade must take place on each of two separate days. The days can be nonconsecutive.",
    rulesUrl: null,
    termsUrl: "https://help.fundednext.com/en/articles/17252927-stellar-1-step-account",
    payoutUrl: null,
    feePolicyUrl: null,
    questions: [
      {
        question: "When is the challenge fee refunded?",
        answer: "For purchases or resets from January 12, 2026 onward, FundedNext refunds the fee with the third reward withdrawal. Earlier purchases or resets follow the first-withdrawal policy.",
      },
      {
        question: "Can the trader share increase?",
        answer: "The standard 80% share rises to 90% when you meet the scale-up requirements. The optional lifetime 95% add-on has its own terms.",
      },
    ],
  },
  {
    slug: "the5ers",
    logo: "/images/firms/the5ers.png",
    comparison: {
      country: "United Kingdom", flag: "🇬🇧", startYear: 2016,
      rating: 4.7, reviews: 44_487, reviewUrl: "https://www.trustpilot.com/review/the5ers.com",
      maxAllocation: 100_000, allocationUrl: "https://the5ers.com/en/high-stakes/",
    },
    // https://the5ers.com/faqs/what-is-the-leverage-in-the-high-stakes-program/
    // https://the5ers.com/faqs/which-trading-platform-do-you-use/
    // https://the5ers.com/faqs/who-can-join-the5ers/
    availability: {
      instruments: ["CFD", "Crypto CFD"],
      assets: ["FX", "Indices", "Metals", "Energy", "Crypto"],
      platforms: ["MT5", "cTrader", "TradingView"],
      restrictedCountries: [],
      platformsByCountry: { US: ["TradingView"] },
    } satisfies ProgramAvailability,
    company: {
      ceo: "Saul Lokier",
      country: "United Kingdom",
      countryFlag: "/images/flag-gb.png",
      trustpilot: "4.7",
      created: "Jan 2016",
      years: "10",
    },
    firm: "The5ers", plan: "High Stakes", account: "$2,500", market: "Forex & CFDs", evaluation: "Two-step",
    fee: "$19", billing: "One-time fee",
    loss: "10% total", lossRule: "5% daily loss limit",
    share: "80%–100%", payout: "Requests every 14 days on the Pro account.",
    target: "10% in phase one, then 5% in phase two",
    minimumDays: "3 profitable days per phase",
    evaluationNote: "For a day to count, closed trades must generate at least 0.5% of the initial balance under the program’s daily profit calculation.",
    rulesUrl: null,
    termsUrl: "https://the5ers.com/high-stakes/",
    payoutUrl: "https://the5ers.com/faqs/payout-policy-and-hub-credit-in-the-high-stakes-program/",
    feePolicyUrl: null,
    questions: [
      {
        question: "How does the challenge fee refund work?",
        answer: "Passing the first two phases earns Hub Credit. You can recover 70% of the fee paid with external funds with the first eligible payout, once the Pro account has been active for 14 days and rewards reach $150.",
      },
      {
        question: "What is the minimum withdrawal?",
        answer: "The5ers sets the minimum at $150 after applying the profit split.",
      },
    ],
  },
  {
    slug: "topstep",
    logo: "/images/firms/topstep.png",
    comparison: {
      country: "United States", flag: "🇺🇸", startYear: 2012,
      rating: 3.7, reviews: 15_151, reviewUrl: "https://www.trustpilot.com/review/topstep.com",
      maxAllocation: 150_000, allocationUrl: "https://help.topstep.com/en/articles/8284197-trading-combine-parameters",
    },
    // Topstep help center articles 8284206 (products), 14434175 (platform), and 8284116 (eligibility).
    availability: {
      instruments: ["Futures"],
      assets: ["FX", "Indices", "Metals", "Energy", "Crypto", "Other Commodities"],
      platforms: ["TopstepX"],
      restrictedCountries: ["NG"],
    } satisfies ProgramAvailability,
    firm: "Topstep", plan: "Trading Combine · Standard", account: "$50,000", market: "Futures", evaluation: "One-step",
    fee: "$49/month", billing: "$149 activation fee after passing",
    loss: "$2,000 trailing", lossRule: "Based on end-of-day balance",
    share: "90%", payout: "Five winning days of $150 or more on the Standard funded account.",
    target: "$3,000",
    minimumDays: "2 trading days",
    evaluationNote: "The consistency rule can raise the profit target if the best trading day exceeds $1,650 on this account.",
    rulesUrl: "https://help.topstep.com/en/articles/8284197-trading-combine-parameters",
    termsUrl: "https://www.topstep.com/topstep-prop",
    payoutUrl: "https://help.topstep.com/en/articles/8284233-topstep-payout-policy",
    feePolicyUrl: null,
    questions: [
      {
        question: "How much can I request per payout?",
        answer: "For the $50,000 Standard Express Funded Account, requests start at $125 and can cover up to half the account balance, capped at $2,000 per request.",
      },
      {
        question: "Do winning days carry over after a payout?",
        answer: "The count restarts after each payout. You’ll need five new winning days of at least $150 each to qualify again on the Standard Express Funded Account.",
      },
    ],
  },
];
