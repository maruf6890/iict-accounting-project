"use client";

import { useState } from "react";
import Link from "next/link";
import { Archive, ArrowLeft, CheckCircle2, Edit, MoreHorizontal, Printer, RotateCcw, Send, Trash2, XCircle } from "lucide-react";
import { BudgetGroup, ExpenseLineItem, IncomeLineItem, PeriodKey } from "./types";
import { PERIODS } from "./periods";
import { BudgetSummaryPanel } from "./budget-summary-panel";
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
import { BN_PERIOD_LABEL, formatBn } from "./bn";

/** Actions the current user may take on this budget; omitted ones aren't shown. */
export interface BudgetDetailActions {
  /** Opens the edit page, on the given tab. */
  onEdit?: (tab?: "details" | "income" | "expense") => void;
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
  /** Surplus brought forward, shown above the income groups. */
  opening?: { label: string; amounts: Partial<Record<PeriodKey, number>> } | null;
  expenseTotals: PeriodTotals;
  title: string;
  subtitle?: string;
  /** Rendered next to the title, e.g. a status badge. */
  badge?: React.ReactNode;
  /** Shown under the page header, e.g. why the budget was rejected. */
  notice?: React.ReactNode;
  actions?: BudgetDetailActions;
  /** Where the Back link goes; omit to hide it. */
  backHref?: string;
}

export function BudgetDetailView({
  incomeGroups,
  expenseGroups,
  incomeTotals,
  opening,
  expenseTotals,
  title,
  subtitle = "View and manage the income and expenditure budget for the current and upcoming financial years.",
  badge,
  notice,
  actions = {},
  backHref,
}: BudgetDetailViewProps) {
  const [tab, setTab] = useState<"income" | "expense" | "summary">("income");

  const editItems = [
    actions.onEdit && { label: "Edit Budget", icon: Edit, onClick: () => actions.onEdit?.() },
  ].filter(Boolean) as MenuItem[];
  const workflowItems = [
    actions.onPrint && { label: "Print Budget (PDF)", icon: Printer, onClick: actions.onPrint },
    actions.onSubmit && { label: "Submit for Approval", icon: Send, onClick: actions.onSubmit },
    actions.onApprove && { label: "Approve Budget", icon: CheckCircle2, onClick: actions.onApprove },
    actions.onReject && { label: "Reject Budget", icon: XCircle, onClick: actions.onReject },
    actions.onRevise && { label: "Back to Draft", icon: RotateCcw, onClick: actions.onRevise },
    actions.onArchive && { label: "Archive Budget", icon: Archive, onClick: actions.onArchive },
  ].filter(Boolean) as MenuItem[];

  const groups = tab === "expense" ? expenseGroups : incomeGroups;

  return (
    <PageWrapper>
      {backHref && (
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2">
            <Link href={backHref}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Link>
          </Button>
        </div>
      )}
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

      {notice}

      <div className="mb-3 flex gap-1 border-b border-base">
        {(
          [
            { key: "income", label: "আয়" },
            { key: "expense", label: "ব্যয়" },
            { key: "summary", label: "সারসংক্ষেপ" },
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

      {tab === "summary" && (
        <BudgetSummaryPanel incomeTotals={incomeTotals} expenseTotals={expenseTotals} opening={opening} />
      )}

      <div className={tab === "summary" ? "hidden" : "space-y-4"}>
        {groups.length === 0 && (
          <div className="rounded-lg border border-dashed border-base p-6 text-center text-sm text-color-muted">
            এখনো কোনো {tab === "income" ? "আয়" : "ব্যয়"} যোগ করা হয়নি।
            {actions.onEdit && (
              <Button variant="link" className="ml-1 h-auto p-0" onClick={() => actions.onEdit?.(tab === "income" ? "income" : "expense")}>
                সম্পাদনা শুরু করুন
              </Button>
            )}
          </div>
        )}
        {tab === "income" && opening && (
          <div className="rounded-2xl border border-base bg-background">
            <div className="flex flex-wrap items-center gap-2 px-4 py-3">
              <span className="min-w-0 flex-1 text-sm font-bold text-color-base">{opening.label}</span>
              {PERIODS.map((p) => (
                <span key={p.key} className="min-w-[190px] flex-1 text-right text-sm">
                  <span className="text-color-muted">{BN_PERIOD_LABEL[p.key]} </span>
                  <span className="font-semibold text-color-base">{formatBn(opening.amounts[p.key] ?? 0)}</span>
                </span>
              ))}
            </div>
          </div>
        )}
        {tab === "income"
          ? incomeGroups.map((g, i) => <GroupBlock key={`${g.code}-${i}`} kind="income" group={g} />)
          : expenseGroups.map((g, i) => <GroupBlock key={`${g.code}-${i}`} kind="expense" group={g} />)}
      </div>

      <div className={tab === "summary" ? "hidden" : "mt-4"}>
        {tab === "income" ? (
          <GrandTotalCard totals={incomeTotals} title="মোট আয়" bangla />
        ) : (
          <GrandTotalCard totals={expenseTotals} title="মোট ব্যয়" bangla />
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
