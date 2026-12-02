// PURPOSE: Renders grouped program terms with keyboard-accessible tabs.
// INPUTS/OUTPUTS: Exports ProfileSections. Accepts a program and an Overview or Details context.
// DEPENDS ON: React, Radix Tabs, the firm program type, and glass-surface.
// USED BY: The Overview and Firm Details routes.
// NOTES: Overview preserves its original fragments. Details starts with evaluation rules and includes a Costs panel.

"use client";

import { Tabs } from "radix-ui";
import { useEffect, useState } from "react";
import type { FirmProgram } from "./[slug]/profile";

const overviewTabs = [
  { id: "overview", label: "Overview" },
  { id: "evaluation", label: "Evaluation" },
  { id: "payouts", label: "Payouts" },
];

const detailTabs = [
  { id: "evaluation", label: "Evaluation rules" },
  { id: "costs", label: "Costs" },
  { id: "payouts", label: "Payouts" },
];

const panelStyle = "min-w-0 space-y-3";
const termsStyle = "glass-surface divide-y divide-line rounded-ui px-4";
const termStyle = "grid gap-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4";
const sourceLink = "inline-flex min-h-8 items-center rounded-ui text-sm font-medium text-accent hover:text-cream";

export function ProfileSections({ program, variant = "overview" }: {
  program: FirmProgram;
  variant?: "overview" | "details";
}) {
  const showDetails = variant === "details";
  const tabs = showDetails ? detailTabs : overviewTabs;
  const defaultTab = tabs[0].id;
  const [selected, setSelected] = useState(defaultTab);

  useEffect(() => {
    function readFragment() {
      const fragment = window.location.hash.slice(1);
      if (!fragment || tabs.some(tab => tab.id === fragment)) setSelected(fragment || defaultTab);
    }
    readFragment();
    window.addEventListener("hashchange", readFragment);
    return () => window.removeEventListener("hashchange", readFragment);
  }, [defaultTab, program.slug, tabs]);

  function selectTab(id: string) {
    setSelected(id);
    window.history.replaceState(window.history.state, "", `#${id}`);
  }

  return (
    <Tabs.Root value={selected} onValueChange={selectTab} className="min-w-0 space-y-4">
      <Tabs.List aria-label={showDetails ? "Rule categories" : "Program sections"} className="flex max-w-full flex-wrap items-center gap-x-5 border-b border-line">
        {tabs.map(tab => (
          <Tabs.Trigger
            key={tab.id}
            value={tab.id}
            className="min-h-9 border-b-2 border-transparent bg-transparent py-1.5 text-[13px] leading-5 text-muted hover:text-cream data-[state=active]:border-accent-start data-[state=active]:text-accent-start [@media(pointer:coarse)]:min-h-11"
          >
            <span id={tab.id} className="scroll-mt-36">{tab.label}</span>
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      {!showDetails && (
        <Tabs.Content value="overview" className={panelStyle}>
          <p className="max-w-prose text-muted">
            The profit target is {program.target}. The evaluation requires {program.minimumDays}.
          </p>
          <dl className="grid gap-3 sm:grid-cols-2">
            {[
              ["Maximum loss", program.loss, program.lossRule],
              ["Trader share", program.share, program.payout],
            ].map(([label, value, detail]) => (
              <div key={label} className="glass-surface rounded-ui p-4">
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="mt-1.5">
                  <span className="block text-lg leading-tight font-semibold tabular-nums">{value}</span>
                  <span className="mt-2 block text-sm text-muted">{detail}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Tabs.Content>
      )}

      <Tabs.Content value="evaluation" className={panelStyle}>
        <dl className={termsStyle}>
          {[
            ["Profit target", program.target],
            ["Minimum activity", program.minimumDays],
            ["Maximum loss", program.loss],
            ["Loss limit rules", program.lossRule],
          ].map(([label, value]) => (
            <div key={label} className={termStyle}>
              <dt className="text-muted">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="max-w-prose text-muted">{program.evaluationNote}</p>
        <a href={program.rulesUrl ?? program.termsUrl} className={sourceLink}>Read the evaluation rules</a>
      </Tabs.Content>

      {showDetails && (
        <Tabs.Content value="costs" className={panelStyle}>
          <dl className={termsStyle}>
            <div className={termStyle}>
              <dt className="text-muted">Challenge fee</dt>
              <dd className="font-semibold text-accent tabular-nums">{program.fee}</dd>
            </div>
            <div className={termStyle}>
              <dt className="text-muted">Billing</dt>
              <dd>{program.billing}</dd>
            </div>
          </dl>
          <a href={program.feePolicyUrl ?? program.termsUrl} className={sourceLink}>Read the fee policy</a>
        </Tabs.Content>
      )}

      <Tabs.Content value="payouts" className={panelStyle}>
        <dl className={termsStyle}>
          <div className={termStyle}>
            <dt className="text-muted">Trader share</dt>
            <dd className="font-semibold text-accent tabular-nums">{program.share}</dd>
          </div>
          <div className={termStyle}>
            <dt className="text-muted">Request eligibility</dt>
            <dd>{program.payout}</dd>
          </div>
        </dl>
        <a href={program.payoutUrl ?? program.termsUrl} className={sourceLink}>Read the payout terms</a>
      </Tabs.Content>
    </Tabs.Root>
  );
}
