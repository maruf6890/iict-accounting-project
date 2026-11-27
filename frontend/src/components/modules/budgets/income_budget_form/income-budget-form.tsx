"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageWrapper from "@/components/base/PageWrapper";
import { GroupCard } from "./group-card";
import { grandTotals } from "./calculations";
import { emptyGroup } from "./factories";
import { GrandTotalCard } from "./grand-total-card";
import { PeriodHeaderLegend } from "./period-header-legend";
import { IncomeGroup } from "./types";

export interface IncomeBudgetFormProps {
  /** The saved group tree to edit. Defaults to empty. */
  initialGroups?: IncomeGroup[];
  /** Fires on every change with the full group tree, for autosave/API sync. */
  onChange?: (groups: IncomeGroup[]) => void;
}

export function IncomeBudgetForm({
  initialGroups = [],
  onChange,
}: IncomeBudgetFormProps) {
  const [groups, setGroups] = useState<IncomeGroup[]>(initialGroups);

  const update = (next: IncomeGroup[]) => {
    setGroups(next);
    onChange?.(next);
  };

  const updateGroup = (index: number, updated: IncomeGroup) => {
    const next = [...groups];
    next[index] = updated;
    update(next);
  };

  const removeGroup = (index: number) => update(groups.filter((_, i) => i !== index));

  const addGroup = () => update([...groups, emptyGroup("", "")]);

  const totals = grandTotals(groups);

  return (
    <PageWrapper>
      <div className="mb-4">
        <h1 className="text-lg font-bold text-color-base">Income Budget</h1>
        <p className="text-sm text-color-muted">
          Add groups, categories and line items for the four budget periods. Enter a count and a
          rate per head to have the amount calculated.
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
    </PageWrapper>
  );
}