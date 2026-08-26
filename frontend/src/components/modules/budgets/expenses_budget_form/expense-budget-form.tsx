"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryCard } from "./category-card";
import { grandTotals, PeriodTotals } from "./calculations";
import { emptyCategory } from "./factories";
import { GrandTotalCard } from "./grand-total-card";
import { initialExpenseCategories } from "./initial-data";
import { PeriodHeaderLegend } from "./period-header-legend";
import { PERIODS } from "./periods";
import { ExpenseCategory } from "./types";
import PageWrapper from "@/components/base/PageWrapper";

export interface ExpenseBudgetFormProps {
  /** Defaults to a small seed dataset — pass real data once wired to the API. */
  initialCategories?: ExpenseCategory[];
  /**
   * Grand total income per period, e.g. from the Income form's grandTotals()
   * or a GET /api/budget-documents/{id} response. Omit to hide the
   * surplus/deficit strip.
   */
  incomeTotals?: PeriodTotals;
  /** Fires on every change with the full categories tree, for autosave/API sync. */
  onChange?: (categories: ExpenseCategory[]) => void;
}

export function ExpenseBudgetForm({
  initialCategories = initialExpenseCategories,
  incomeTotals,
  onChange,
}: ExpenseBudgetFormProps) {
  const [categories, setCategories] = useState<ExpenseCategory[]>(initialCategories);

  const update = (next: ExpenseCategory[]) => {
    setCategories(next);
    onChange?.(next);
  };

  const updateCategory = (index: number, updated: ExpenseCategory) => {
    const next = [...categories];
    next[index] = updated;
    update(next);
  };

  const removeCategory = (index: number) => update(categories.filter((_, i) => i !== index));

  const addCategory = () => update([...categories, emptyCategory("", "")]);

  const totals = grandTotals(categories);

  return (
    <PageWrapper>
      <div className="mb-4">
        <h1 className="text-lg font-bold text-color-base">Expense Budget</h1>
        <p className="text-sm text-color-muted">
          Dynamic categories &amp; line items · 4 fixed budget periods · Qty × Rate
          auto-calculated amounts · funding source tag per row
        </p>
      </div>

      <PeriodHeaderLegend />

      <div className="space-y-3">
        {categories.map((cat, i) => (
          <CategoryCard
            key={cat.id}
            category={cat}
            onChange={(u) => updateCategory(i, u)}
            onRemove={() => removeCategory(i)}
          />
        ))}
      </div>

      <div className="mt-3">
        <Button type="button" variant="outline" onClick={addCategory}>
          <Plus size={16} /> Add category
        </Button>
      </div>

      <div className="mt-4">
        <GrandTotalCard totals={totals} />
      </div>

      
    </PageWrapper>
  );
}

// Re-exported so consumers can build a placeholder incomeTotals without
// importing from the income module directly.
export function emptyIncomeTotals(): PeriodTotals {
  const totals = {} as PeriodTotals;
  PERIODS.forEach((p) => (totals[p.key] = 0));
  return totals;
}
