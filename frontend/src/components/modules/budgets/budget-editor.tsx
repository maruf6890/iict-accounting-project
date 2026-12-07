"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import PageWrapper from "@/components/base/PageWrapper";
import { LoadError } from "@/components/base/load-error";
import { AppButton } from "@/components/base/AppButton";
import { Button } from "@/components/ui/button";
import { accountingPeriodApi, budgetApi, type BudgetStructure } from "@/lib/api";
import { useRole } from "@/lib/use-role";
import { BUDGET_STATUS_LABEL } from "../budget/status";
import { fromExpenseForm, fromIncomeForm, toExpenseForm, toIncomeForm } from "./api-mapping";
import {
  BudgetDetailsForm,
  validateBudgetDetails,
  type BudgetDetailsErrors,
  type BudgetDetailsValue,
} from "./budget-details-form";
import { RejectionNotice, hasRejection } from "./rejection-notice";
import { PeriodYearsProvider, periodYearsOf } from "./period-years";
import { findProblem } from "./find-problem";
import { isMissingBudget } from "./missing";
import { UnsavedChangesGuard } from "./unsaved-changes-guard";
import { IncomeBudgetForm } from "./income_budget_form/income-budget-form";
import type { IncomeGroup } from "./income_budget_form/types";
import { openingFromApi, openingToApi, type OpeningBalanceValue } from "./income_budget_form/opening-balance-card";
import { ExpenseBudgetForm } from "./expenses_budget_form";
import type { ExpenseGroup } from "./expenses_budget_form/types";

export type EditorTab = "details" | "income" | "expense";

const TABS: { key: EditorTab; label: string }[] = [
  { key: "details", label: "Details" },
  { key: "income", label: "Income Budget" },
  { key: "expense", label: "Expenditure Budget" },
];

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

function collapseGroups<T extends { collapsed: boolean }>(groups: T[], { budget }: BudgetStructure, canEdit: boolean): T[] {
  const collapsed = canEdit && budget.status === "DRAFT" && groups.length > 1;
  return groups.map((group) => ({ ...group, collapsed }));
}

/** The form tree as it would be saved, ignoring which cards are open. */
const content = (groups: unknown) => JSON.stringify(groups, (key, value) => (key === "collapsed" ? undefined : value));

const detailsOf = (data: BudgetStructure): BudgetDetailsValue => ({
  title: data.budget.title,
  titleBn: data.budget.titleBn ?? "",
  financialYear: data.budget.financialYear,
  actualAsOf: data.actualAsOf ?? "",
});

/**
 * One page, three tabs: the budget's details, its income and its expenditure.
 * A single Save writes whichever tabs changed, one after the other.
 */
export function BudgetEditor({ budgetId, initialTab = "details" }: { budgetId: string; initialTab?: EditorTab }) {
  const { canEdit } = useRole();
  const [tab, setTab] = useState<EditorTab>(initialTab);
  const [data, setData] = useState<BudgetStructure | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);
  const [yearOptions, setYearOptions] = useState<string[]>([]);

  // Details are edited on a copy; null means untouched.
  const [detailsEdit, setDetailsEdit] = useState<BudgetDetailsValue | null>(null);
  const [detailsErrors, setDetailsErrors] = useState<BudgetDetailsErrors>({});
  const [incomeDirty, setIncomeDirty] = useState(false);
  const [expenseDirty, setExpenseDirty] = useState(false);

  // The income and expense forms own their state; we keep their latest trees here for saving.
  const latestIncome = useRef<IncomeGroup[] | null>(null);
  const latestExpense = useRef<ExpenseGroup[] | null>(null);
  const latestOpening = useRef<OpeningBalanceValue | null>(null);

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

  useEffect(() => {
    accountingPeriodApi
      .list()
      .then((rows) => setYearOptions(rows.filter((p) => !p.isClosed).map((p) => p.yearName)))
      .catch(() => undefined); // the current year is still selectable
  }, []);

  // A long budget opens as a list of groups. Read-only ones stay open, because their
  // expand buttons are disabled along with the rest of the form.
  const initialIncome = useMemo(() => (data ? collapseGroups(toIncomeForm(data.income), data, canEdit) : []), [data, canEdit]);
  const initialExpense = useMemo(() => (data ? collapseGroups(toExpenseForm(data.expense), data, canEdit) : []), [data, canEdit]);
  const initialOpening = useMemo(
    () => openingFromApi(data?.openingBalance ?? null, data?.openingBalanceLabel ?? null),
    [data],
  );

  const saved = data ? detailsOf(data) : null;
  const details = detailsEdit ?? saved;
  const detailsDirty = !!detailsEdit && !!saved && JSON.stringify(detailsEdit) !== JSON.stringify(saved);
  const dirtyTabs: Record<EditorTab, boolean> = { details: detailsDirty, income: incomeDirty, expense: expenseDirty };
  const dirty = detailsDirty || incomeDirty || expenseDirty;

  const handleIncomeChange = (groups: IncomeGroup[]) => {
    const previous = latestIncome.current ?? initialIncome;
    latestIncome.current = groups;
    if (content(previous) !== content(groups)) setIncomeDirty(true);
  };

  const handleOpeningChange = (opening: OpeningBalanceValue) => {
    const previous = latestOpening.current ?? initialOpening;
    latestOpening.current = opening;
    if (JSON.stringify(previous) !== JSON.stringify(opening)) setIncomeDirty(true);
  };

  const handleExpenseChange = (groups: ExpenseGroup[]) => {
    const previous = latestExpense.current ?? initialExpense;
    latestExpense.current = groups;
    if (content(previous) !== content(groups)) setExpenseDirty(true);
  };

  async function save() {
    if (!data || !saved) return;

    // Check everything first, so a mistake in one tab doesn't leave the others half saved.
    if (detailsDirty && detailsEdit) {
      const found = validateBudgetDetails(detailsEdit);
      setDetailsErrors(found);
      if (Object.keys(found).length > 0) {
        setTab("details");
        toast.error(Object.values(found)[0]);
        return;
      }
    }
    const incomeGroups = latestIncome.current ?? initialIncome;
    const expenseGroups = latestExpense.current ?? initialExpense;
    const incomeProblem = incomeDirty ? findProblem(incomeGroups) : null;
    if (incomeProblem) {
      setTab("income");
      toast.error(`Income: ${incomeProblem}`);
      return;
    }
    const expenseProblem = expenseDirty ? findProblem(expenseGroups) : null;
    if (expenseProblem) {
      setTab("expense");
      toast.error(`Expenditure: ${expenseProblem}`);
      return;
    }

    setSaving(true);
    const done: string[] = [];
    const failed: { label: string; tab: EditorTab; message: string }[] = [];

    if (detailsDirty && detailsEdit) {
      try {
        await budgetApi.update(budgetId, {
          title: detailsEdit.title.trim(),
          titleBn: detailsEdit.titleBn.trim() || null,
          financialYear: detailsEdit.financialYear,
          actualAsOf: detailsEdit.actualAsOf || null,
        });
        // Show the new title and years straight away.
        setData((prev) =>
          prev && {
            ...prev,
            actualAsOf: detailsEdit.actualAsOf || null,
            budget: {
              ...prev.budget,
              title: detailsEdit.title.trim(),
              titleBn: detailsEdit.titleBn.trim() || null,
              financialYear: detailsEdit.financialYear,
            },
          },
        );
        setDetailsEdit(null);
        done.push("details");
      } catch (err) {
        failed.push({ label: "Details", tab: "details", message: errorMessage(err) });
      }
    }

    if (incomeDirty) {
      try {
        await budgetApi.saveIncome(
          budgetId,
          fromIncomeForm(incomeGroups),
          openingToApi(latestOpening.current ?? initialOpening),
        );
        setIncomeDirty(false);
        done.push("income");
      } catch (err) {
        failed.push({ label: "Income budget", tab: "income", message: errorMessage(err) });
      }
    }

    if (expenseDirty) {
      try {
        await budgetApi.saveExpense(budgetId, fromExpenseForm(expenseGroups));
        setExpenseDirty(false);
        done.push("expenditure");
      } catch (err) {
        failed.push({ label: "Expenditure budget", tab: "expense", message: errorMessage(err) });
      }
    }

    setSaving(false);
    if (failed.length === 0) {
      toast.success("Budget saved");
      return;
    }
    // Some parts may have been saved already; say exactly which.
    setTab(failed[0].tab);
    toast.error(
      `${done.length > 0 ? `Saved: ${done.join(", ")}. ` : ""}Not saved: ${failed
        .map((f) => `${f.label} (${f.message})`)
        .join("; ")}. Fix it and press Save again.`,
      { duration: 10000 },
    );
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

  if (!data || !details) {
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
              Edit budget · {data.budget.financialYear}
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

      {hasRejection(data.budget.status, data.rejectedAt) && (
        <RejectionNotice compact reason={data.rejectionReason} rejectedAt={data.rejectedAt} />
      )}

      <div className="flex gap-1 border-b border-base" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium ${
              tab === t.key ? "border-b-2 border-foreground text-color-base" : "text-color-muted hover:text-color-base"
            }`}
          >
            {t.label}
            {dirtyTabs[t.key] && <span aria-label="unsaved changes" className="size-1.5 rounded-full bg-amber-600" />}
          </button>
        ))}
      </div>

      {/* Read-only budgets still render the forms for reference; saving is disabled above.
          All three tabs stay mounted so nothing typed is lost when switching. */}
      <fieldset disabled={!editable || saving} className="min-w-0">
        <PeriodYearsProvider years={periodYearsOf(details.financialYear)}>
          <div className={tab === "details" ? "" : "hidden"}>
            <BudgetDetailsForm
              value={details}
              onChange={(next) => {
                setDetailsEdit(next);
                setDetailsErrors({});
              }}
              errors={detailsErrors}
              yearOptions={yearOptions}
            />
          </div>
          <div className={tab === "income" ? "" : "hidden"}>
            <IncomeBudgetForm
              initialGroups={initialIncome}
              onChange={handleIncomeChange}
              initialOpening={initialOpening}
              onOpeningChange={handleOpeningChange}
            />
          </div>
          <div className={tab === "expense" ? "" : "hidden"}>
            <ExpenseBudgetForm initialGroups={initialExpense} onChange={handleExpenseChange} />
          </div>
        </PeriodYearsProvider>
      </fieldset>
    </div>
  );
}
