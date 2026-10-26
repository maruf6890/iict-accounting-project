"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import PageWrapper from "@/components/base/PageWrapper";
import { AppButton } from "@/components/base/AppButton";
import { Button } from "@/components/ui/button";
import { budgetApi, type BudgetStructure } from "@/lib/api";
import { BUDGET_STATUS_LABEL } from "../budget/status";
import { fromExpenseForm, fromIncomeForm, findUnnamed, incomeTotals, toExpenseForm, toIncomeForm } from "./api-mapping";
import { IncomeBudgetForm } from "./income_budget_form/income-budget-form";
import type { IncomeGroup } from "./income_budget_form/types";
import { ExpenseBudgetForm } from "./expenses_budget_form";
import type { ExpenseGroup } from "./expenses_budget_form/types";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

export function BudgetEditor({ budgetId, type }: { budgetId: string; type: "income" | "expense" }) {
  const [data, setData] = useState<BudgetStructure | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  // The forms own their state; we keep the latest tree here for saving.
  const latest = useRef<IncomeGroup[] | ExpenseGroup[] | null>(null);

  useEffect(() => {
    budgetApi
      .structure(budgetId)
      .then(setData)
      .catch((err) => setLoadError(errorMessage(err)));
  }, [budgetId]);

  // Warn before closing the tab with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const initialIncome = useMemo(() => (data ? toIncomeForm(data.income) : []), [data]);
  const initialExpense = useMemo(() => (data ? toExpenseForm(data.expense) : []), [data]);
  // The expense form's surplus/deficit strip wants plain income amounts per period.
  const totalsForExpense = useMemo(() => {
    if (!data) return undefined;
    const totals = incomeTotals(data.income);
    return {
      approved: totals.approved.amount,
      actual: totals.actual.amount,
      revised: totals.revised.amount,
      proposed: totals.proposed.amount,
    };
  }, [data]);

  const handleChange = (groups: IncomeGroup[] | ExpenseGroup[]) => {
    latest.current = groups;
    setDirty(true);
  };

  async function save() {
    const groups = latest.current ?? (type === "income" ? initialIncome : initialExpense);
    const missing = findUnnamed(groups);
    if (missing) {
      toast.error(missing);
      return;
    }
    setSaving(true);
    try {
      if (type === "income") await budgetApi.saveIncome(budgetId, fromIncomeForm(groups as IncomeGroup[]));
      else await budgetApi.saveExpense(budgetId, fromExpenseForm(groups as ExpenseGroup[]));
      setDirty(false);
      toast.success(type === "income" ? "Income budget saved" : "Expense budget saved");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loadError) {
    return (
      <PageWrapper>
        <p className="text-sm text-color-muted">
          {loadError}{" "}
          <Link href="/budget" className="text-primary hover:underline">
            Back to budgets
          </Link>
        </p>
      </PageWrapper>
    );
  }

  if (!data) {
    return (
      <PageWrapper>
        <p className="text-sm text-color-muted">Loading…</p>
      </PageWrapper>
    );
  }

  const editable = data.budget.status === "DRAFT";

  return (
    <div className="space-y-3">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-base bg-surface px-4 py-2 shadow-sm">
        <div className="flex min-w-0 items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href={`/budget/${budgetId}`}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Link>
          </Button>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-color-base">{data.budget.title}</p>
            <p className="text-xs text-color-muted">
              {type === "income" ? "Income" : "Expenditure"} · {data.budget.financialYear}
              {dirty && <span className="ml-2 text-amber-700">Unsaved changes</span>}
            </p>
          </div>
        </div>
        {editable ? (
          <AppButton type="button" onClick={save} loading={saving} disabled={saving || !dirty}>
            <Save className="h-4 w-4" /> Save
          </AppButton>
        ) : (
          <p className="text-xs text-color-muted">
            {BUDGET_STATUS_LABEL[data.budget.status]} budgets can&apos;t be edited.
          </p>
        )}
      </div>

      {/* Read-only budgets still render the form for reference; saving is disabled above. */}
      <fieldset disabled={!editable} className="min-w-0">
        {type === "income" ? (
          <IncomeBudgetForm initialGroups={initialIncome} onChange={handleChange} />
        ) : (
          <ExpenseBudgetForm initialGroups={initialExpense} incomeTotals={totalsForExpense} onChange={handleChange} />
        )}
      </fieldset>
    </div>
  );
}
