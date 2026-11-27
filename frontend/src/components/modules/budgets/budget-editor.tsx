"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import PageWrapper from "@/components/base/PageWrapper";
import { LoadError } from "@/components/base/load-error";
import { AppButton } from "@/components/base/AppButton";
import { Button } from "@/components/ui/button";
import { budgetApi, type BudgetStructure } from "@/lib/api";
import { usePermissions } from "@/lib/use-permissions";
import { BUDGET_STATUS_LABEL } from "../budget/status";
import { fromExpenseForm, fromIncomeForm, toExpenseForm, toIncomeForm } from "./api-mapping";
import { findProblem } from "./find-problem";
import { isMissingBudget } from "./missing";
import { UnsavedChangesGuard } from "./unsaved-changes-guard";
import { IncomeBudgetForm } from "./income_budget_form/income-budget-form";
import type { IncomeGroup } from "./income_budget_form/types";
import { ExpenseBudgetForm } from "./expenses_budget_form";
import type { ExpenseGroup } from "./expenses_budget_form/types";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

function collapseGroups<T extends { collapsed: boolean }>(groups: T[], { budget }: BudgetStructure, canEdit: boolean): T[] {
  const collapsed = canEdit && budget.status === "DRAFT" && groups.length > 1;
  return groups.map((group) => ({ ...group, collapsed }));
}

/** The form tree as it would be saved, ignoring which cards are open. */
const content = (groups: unknown) => JSON.stringify(groups, (key, value) => (key === "collapsed" ? undefined : value));

export function BudgetEditor({ budgetId, type }: { budgetId: string; type: "income" | "expense" }) {
  const { canEdit } = usePermissions();
  const [data, setData] = useState<BudgetStructure | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  // The forms own their state; we keep the latest tree here for saving.
  const latest = useRef<IncomeGroup[] | ExpenseGroup[] | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await budgetApi.structure(budgetId));
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
    }
  }, [budgetId]);

  useEffect(() => {
    load();
  }, [load]);

  // A long budget opens as a list of groups. Read-only ones stay open, because their
  // expand buttons are disabled along with the rest of the form.
  const initialIncome = useMemo(() => (data ? collapseGroups(toIncomeForm(data.income), data, canEdit) : []), [data, canEdit]);
  const initialExpense = useMemo(() => (data ? collapseGroups(toExpenseForm(data.expense), data, canEdit) : []), [data, canEdit]);

  const handleChange = (groups: IncomeGroup[] | ExpenseGroup[]) => {
    const previous = latest.current ?? (type === "income" ? initialIncome : initialExpense);
    latest.current = groups;
    if (content(previous) !== content(groups)) setDirty(true);
  };

  async function save() {
    const groups = latest.current ?? (type === "income" ? initialIncome : initialExpense);
    const problem = findProblem(groups);
    if (problem) {
      toast.error(problem);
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
        {isMissingBudget(budgetId, loadError) ? (
          <p className="text-sm text-color-muted">
            This budget doesn&apos;t exist or was deleted.{" "}
            <Link href="/budget" className="text-primary hover:underline">
              Back to budgets
            </Link>
          </p>
        ) : (
          <LoadError error={loadError} onRetry={load} />
        )}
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

  const isDraft = data.budget.status === "DRAFT";
  const editable = isDraft && canEdit;

  return (
    <div className="space-y-3">
      <UnsavedChangesGuard active={dirty} />
      <div className="sticky top-0 z-10 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-base bg-surface px-4 py-2 shadow-sm">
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
            {isDraft
              ? "You don't have permission to edit budgets."
              : `${BUDGET_STATUS_LABEL[data.budget.status]} budgets can't be edited.`}
          </p>
        )}
      </div>

      {/* Read-only budgets still render the form for reference; saving is disabled above. */}
      <fieldset disabled={!editable} className="min-w-0">
        {type === "income" ? (
          <IncomeBudgetForm initialGroups={initialIncome} onChange={handleChange} />
        ) : (
          <ExpenseBudgetForm initialGroups={initialExpense} onChange={handleChange} />
        )}
      </fieldset>
    </div>
  );
}
