"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryCard } from "./category-card";
import { grandTotals } from "./calculations";
import { emptyCategory } from "./factories";
import { GrandTotalCard } from "./grand-total-card";
import { initialIncomeCategories } from "./initial-data";
import { PeriodHeaderLegend } from "./period-header-legend";
import { IncomeCategory } from "./types";
import PageWrapper from "@/components/base/PageWrapper";

export interface IncomeBudgetFormProps {
  /** Defaults to a small seed dataset — pass real data once wired to the API. */
  initialCategories?: IncomeCategory[];
  /** Fires on every change with the full categories tree, for autosave/API sync. */
  onChange?: (categories: IncomeCategory[]) => void;
}

export function IncomeBudgetForm({
  initialCategories = initialIncomeCategories,
  onChange,
}: IncomeBudgetFormProps) {
  const [categories, setCategories] = useState<IncomeCategory[]>(initialCategories);

  const update = (next: IncomeCategory[]) => {
    setCategories(next);
    onChange?.(next);
  };

  const updateCategory = (index: number, updated: IncomeCategory) => {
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
        <h1 className="text-lg font-bold text-color-base">Income Budget</h1>
        <p className="text-sm text-color-muted">
          Dynamic categories &amp; line items · 4 fixed budget periods · auto-calculated
          totals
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
