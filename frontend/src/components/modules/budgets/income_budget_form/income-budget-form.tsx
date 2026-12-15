"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageWrapper from "@/components/base/PageWrapper";
import PageHeader from "@/components/base/PageHeader";
import { GroupCard } from "./group-card";
import { grandTotals, withOpeningBalance } from "./calculations";
import { emptyGroup } from "./factories";
import { GrandTotalCard } from "./grand-total-card";
import { PeriodHeaderLegend } from "./period-header-legend";
import { OpeningBalanceCard, emptyOpeningBalance, type OpeningBalanceValue } from "./opening-balance-card";
import { IncomeGroup } from "./types";

export interface IncomeBudgetFormProps {
  /** The saved group tree to edit. Defaults to empty. */
  initialGroups?: IncomeGroup[];
  /** Fires on every change with the full group tree, for autosave/API sync. */
  onChange?: (groups: IncomeGroup[]) => void;
  /** The saved surplus brought forward. Defaults to none. */
  initialOpening?: OpeningBalanceValue;
  /** Fires on every change of the opening balance. */
  onOpeningChange?: (opening: OpeningBalanceValue) => void;
}

export function IncomeBudgetForm({
  initialGroups = [],
  onChange,
  initialOpening,
  onOpeningChange,
}: IncomeBudgetFormProps) {
  const [groups, setGroups] = useState<IncomeGroup[]>(initialGroups);
  const [opening, setOpening] = useState<OpeningBalanceValue>(initialOpening ?? emptyOpeningBalance());

  const updateOpening = (next: OpeningBalanceValue) => {
    setOpening(next);
    onOpeningChange?.(next);
  };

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

  const totals = withOpeningBalance(grandTotals(groups), opening.values);

  return (
    <PageWrapper>
      <PageHeader
        title="Income Budget"
        description="Add groups, categories and line items for the four budget periods. Enter a count and a rate per head to have the amount calculated."
      />

      {/* The column headers come first; the opening balance sits right under them. */}
      <PeriodHeaderLegend />
      <OpeningBalanceCard value={opening} onChange={updateOpening} />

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
        <GrandTotalCard totals={totals} title="মোট আয়" bangla />
      </div>
    </PageWrapper>
  );
}