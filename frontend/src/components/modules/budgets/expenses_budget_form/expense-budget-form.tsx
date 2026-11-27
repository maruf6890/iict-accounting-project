"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GroupCard } from "./group-card";
import { grandTotals } from "./calculations";
import { emptyGroup } from "./factories";
import { GrandTotalCard } from "./grand-total-card";
import { PeriodHeaderLegend } from "./period-header-legend";

import { ExpenseGroup } from "./types";

export interface ExpenseBudgetFormProps {
  /** The saved group tree to edit. Defaults to empty. */
  initialGroups?: ExpenseGroup[];
  /** Fires on every change with the full group tree, for autosave/API sync. */
  onChange?: (groups: ExpenseGroup[]) => void;
}

export function ExpenseBudgetForm({
  initialGroups = [],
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
    <div className="mx-auto max-w-5xl bg-background py-4 text-color-base sm:px-4">
      <div className="mb-4">
        <h1 className="text-lg font-bold text-color-base">Expense Budget</h1>
        <p className="text-sm text-color-muted">
          Add groups, categories and line items for the four budget periods. Enter a quantity and a
          rate to have the amount calculated, and pick a funding source for each row.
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
    </div>
  );
}

