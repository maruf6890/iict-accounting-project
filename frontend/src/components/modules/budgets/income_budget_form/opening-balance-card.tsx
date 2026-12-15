"use client";

import { BnNumberInput } from "../bn-input";
import { Input } from "@/components/ui/input";
import { PERIODS } from "./periods";
import type { PeriodKey } from "./types";

/** The surplus brought forward ("উদ্বৃত্ত"), kept as raw input text like the rest of the form. */
export interface OpeningBalanceValue {
  label: string;
  values: Record<PeriodKey, string>;
}

export const emptyOpeningBalance = (): OpeningBalanceValue => ({
  label: "",
  values: { approved: "", actual: "", revised: "", proposed: "" },
});

/** The saved balance as form input text. */
export function openingFromApi(
  balance: Partial<Record<PeriodKey, number>> | null,
  label: string | null,
): OpeningBalanceValue {
  const opening = emptyOpeningBalance();
  for (const p of PERIODS) {
    const amount = balance?.[p.key];
    if (typeof amount === "number") opening.values[p.key] = String(amount);
  }
  opening.label = label ?? "";
  return opening;
}

/** What the API stores: amounts only for filled periods, null when there is no balance at all. */
export function openingToApi(opening: OpeningBalanceValue) {
  const entries = PERIODS.map((p) => [p.key, parseFloat(opening.values[p.key])] as const).filter(([, n]) => !Number.isNaN(n));
  return {
    openingBalance: entries.length > 0 ? (Object.fromEntries(entries) as Partial<Record<PeriodKey, number>>) : null,
    openingBalanceLabel: opening.label.trim() || null,
  };
}

export const DEFAULT_OPENING_LABEL = "পূর্ববর্তী অর্থ বছরের উদ্বৃত্ত";

interface OpeningBalanceCardProps {
  value: OpeningBalanceValue;
  onChange: (value: OpeningBalanceValue) => void;
}

/** Amount brought forward from earlier years; it is added to the income of each period. */
export function OpeningBalanceCard({ value, onChange }: OpeningBalanceCardProps) {
  const setAmount = (key: PeriodKey, text: string) => {
    // Digits and one decimal point only.
    if (!/^\d*\.?\d{0,2}$/.test(text)) return;
    onChange({ ...value, values: { ...value.values, [key]: text } });
  };

  return (
    <div className="mb-3 rounded-2xl border border-base bg-background px-3 py-3 sm:px-4">
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-sm font-bold text-color-base">Opening balance (উদ্বৃত্ত)</span>
        <span className="text-xs text-color-muted">Added to each period&apos;s income. Leave empty if none.</span>
      </div>
      <Input
        value={value.label}
        onChange={(e) => onChange({ ...value, label: e.target.value })}
        placeholder={DEFAULT_OPENING_LABEL}
        maxLength={300}
        aria-label="Opening balance label printed on the budget"
        className="mb-2 h-8 text-sm"
      />
      <div className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <BnNumberInput
            key={p.key}
            value={value.values[p.key]}
            onChange={(v) => setAmount(p.key, v)}
            decimals={2}
            placeholder="০"
            aria-label={`Opening balance, ${p.label}`}
            className="h-8 min-w-[190px] flex-1 text-right text-sm"
          />
        ))}
      </div>
    </div>
  );
}
