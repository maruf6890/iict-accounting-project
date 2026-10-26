"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GroupCard } from "./group-card";
import { grandTotals, PeriodTotals } from "./calculations";
import { emptyGroup } from "./factories";
import { GrandTotalCard } from "./grand-total-card";
import { initialExpenseGroups } from "./initial-data";
import { PeriodHeaderLegend } from "./period-header-legend";
import { PERIODS } from "./periods";

import { ExpenseGroup } from "./types";

export interface ExpenseBudgetFormProps {
  /** Defaults to a small seed dataset — pass real data once wired to the API. */
  initialGroups?: ExpenseGroup[];
  /**
   * Grand total income per period, e.g. from the Income form's grandTotals()
   * or a GET /api/budget-documents/{id} response. Omit to hide the
   * surplus/deficit strip.
   */
  incomeTotals?: PeriodTotals;
  /** Fires on every change with the full group tree, for autosave/API sync. */
  onChange?: (groups: ExpenseGroup[]) => void;
}

export function ExpenseBudgetForm({
  initialGroups = initialExpenseGroups,
  incomeTotals,
  onChange,
}: ExpenseBudgetFormProps) {
  const [groups, setGroups] = useState<ExpenseGroup[]>(initialGroups);

  const update = (next: ExpenseGroup[]) => {
    setGroups(next);
    onChange?.(next);
  };

  const updateGroup = (index: number, updated: ExpenseGroup) => {
    const next = [...groups];
    next[index] = updated;
    update(next);
  };

  const removeGroup = (index: number) => update(groups.filter((_, i) => i !== index));

  const addGroup = () => update([...groups, emptyGroup("", "")]);

  const totals = grandTotals(groups);

  return (
    <div className="mx-auto max-w-5xl bg-background p-4 text-color-base">
      <div className="mb-4">
        <h1 className="text-lg font-bold text-color-base">Expense Budget</h1>
        <p className="text-sm text-color-muted">
          Groups &amp; dynamic categories &amp; line items · 4 fixed budget periods · Qty ×
          Rate auto-calculated amounts · funding source tag per row
        </p>
      </div>

      <PeriodHeaderLegend />

      <div className="space-y-4">
        {groups.map((grp, i) => (
          <GroupCard
            key={grp.id}
            group={grp}
            onChange={(u) => updateGroup(i, u)}
            onRemove={() => removeGroup(i)}
          />
        ))}
      </div>

      <div className="mt-3">
        <Button type="button" variant="outline" onClick={addGroup}>
          <Plus size={16} /> Add group
        </Button>
      </div>

      <div className="mt-4">
        <GrandTotalCard totals={totals} />
      </div>

      {/* {incomeTotals && (
        <div className="mt-3">
          <SurplusCard incomeTotals={incomeTotals} expenseTotals={totals} />
        </div>
      )} */}
    </div>
  );
}

// Re-exported so consumers can build a placeholder incomeTotals without
// importing from the income module directly.
export function emptyIncomeTotals(): PeriodTotals {
  const totals = {} as PeriodTotals;
  PERIODS.forEach((p) => (totals[p.key] = 0));
  return totals;
}