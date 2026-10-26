"use client";

import { useState } from "react";
import { Archive, CheckCircle2, Edit, MoreHorizontal, Printer, RotateCcw, Send, Trash2, XCircle } from "lucide-react";
import { BudgetGroup, ExpenseLineItem, IncomeLineItem } from "./types";
import { GroupBlock } from "./group_block";
import PageHeader from "@/components/base/PageHeader";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import PageWrapper from "@/components/base/PageWrapper";
import { GrandTotalCard, PeriodTotals } from "./income_budget_form";

/** Actions the current user may take on this budget; omitted ones aren't shown. */
export interface BudgetDetailActions {
  onEditIncome?: () => void;
  onEditExpense?: () => void;
  onPrint?: () => void;
  onSubmit?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  onRevise?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
}

export interface BudgetDetailViewProps {
  incomeGroups: BudgetGroup<IncomeLineItem>[];
  expenseGroups: BudgetGroup<ExpenseLineItem>[];
  incomeTotals: PeriodTotals;
  expenseTotals: PeriodTotals;
  title: string;
  subtitle?: string;
  /** Rendered next to the title, e.g. a status badge. */
  badge?: React.ReactNode;
  actions?: BudgetDetailActions;
}

export function BudgetDetailView({
  incomeGroups,
  expenseGroups,
  incomeTotals,
  expenseTotals,
  title,
  subtitle = "View and manage the income and expenditure budget for the current and upcoming financial years.",
  badge,
  actions = {},
}: BudgetDetailViewProps) {
  const [tab, setTab] = useState<"income" | "expense">("income");

  const editItems = [
    actions.onEditIncome && { label: "Edit Income Budget", icon: Edit, onClick: actions.onEditIncome },
    actions.onEditExpense && { label: "Edit Expenses Budget", icon: Edit, onClick: actions.onEditExpense },
  ].filter(Boolean) as MenuItem[];
  const workflowItems = [
    actions.onPrint && { label: "Print Budget (PDF)", icon: Printer, onClick: actions.onPrint },
    actions.onSubmit && { label: "Submit for Approval", icon: Send, onClick: actions.onSubmit },
    actions.onApprove && { label: "Approve Budget", icon: CheckCircle2, onClick: actions.onApprove },
    actions.onReject && { label: "Reject Budget", icon: XCircle, onClick: actions.onReject },
    actions.onRevise && { label: "Back to Draft", icon: RotateCcw, onClick: actions.onRevise },
    actions.onArchive && { label: "Archive Budget", icon: Archive, onClick: actions.onArchive },
  ].filter(Boolean) as MenuItem[];

  const groups = tab === "income" ? incomeGroups : expenseGroups;

  return (
    <PageWrapper>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-2">
            {title}
            {badge}
          </span>
        }
        description={subtitle}
        actions={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Budget actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {editItems.map((item) => (
                <MenuEntry key={item.label} item={item} />
              ))}
              {editItems.length > 0 && workflowItems.length > 0 && <DropdownMenuSeparator />}
              {workflowItems.map((item) => (
                <MenuEntry key={item.label} item={item} />
              ))}
              {actions.onDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={actions.onDelete} className="text-destructive focus:text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" /> Delete Budget
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />

      <div className="mb-3 flex gap-1 border-b border-base">
        {(
          [
            { key: "income", label: "Income" },
            { key: "expense", label: "Expenditure" },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-3 py-2 text-sm font-medium ${
              tab === t.key ? "border-b-2 border-foreground text-color-base" : "text-color-muted hover:text-color-base"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {groups.length === 0 && (
          <div className="rounded-lg border border-dashed border-base p-6 text-center text-sm text-color-muted">
            No {tab === "income" ? "income" : "expenditure"} entered yet.
            {(tab === "income" ? actions.onEditIncome : actions.onEditExpense) && (
              <Button
                variant="link"
                className="ml-1 h-auto p-0"
                onClick={tab === "income" ? actions.onEditIncome : actions.onEditExpense}
              >
                Start editing
              </Button>
            )}
          </div>
        )}
        {tab === "income"
          ? incomeGroups.map((g, i) => <GroupBlock key={`${g.code}-${i}`} kind="income" group={g} />)
          : expenseGroups.map((g, i) => <GroupBlock key={`${g.code}-${i}`} kind="expense" group={g} />)}
      </div>

      <div className="mt-4">
        {tab === "income" ? (
          <GrandTotalCard totals={incomeTotals} title="Total Income" />
        ) : (
          <GrandTotalCard totals={expenseTotals} title="Total Expenditure" />
        )}
      </div>
    </PageWrapper>
  );
}

interface MenuItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
}

function MenuEntry({ item }: { item: MenuItem }) {
  const Icon = item.icon;
  return (
    <DropdownMenuItem onClick={item.onClick}>
      <Icon className="mr-2 h-4 w-4" /> {item.label}
    </DropdownMenuItem>
  );
}
