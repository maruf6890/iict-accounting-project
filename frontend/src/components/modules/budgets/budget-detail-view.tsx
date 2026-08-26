"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { SectionBlock } from "./section-block";
import { dummyExpenseSections, dummyIncomeSections } from "./dummy-data";
import { BudgetSection, ExpenseLineItem, IncomeLineItem } from "./types";
import PageWrapper from "@/components/base/PageWrapper";

export interface BudgetDetailViewProps {
  /** Defaults to dummy content — pass real data once the API is wired up. */
  incomeSections?: BudgetSection<IncomeLineItem>[];
  expenseSections?: BudgetSection<ExpenseLineItem>[];
  title?: string;
  subtitle?: string;
  onPrint?: () => void;
}

export function BudgetDetailView({
  incomeSections = dummyIncomeSections,
  expenseSections = dummyExpenseSections,
  title = "Budget — Detail View",
  subtitle = "Expand a line item to see the full breakdown behind each amount",
  onPrint,
}: BudgetDetailViewProps) {
  const [tab, setTab] = useState<"income" | "expense">("income");

  return (
  <PageWrapper>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-color-base">{title}</h1>
          <p className="text-sm text-color-muted">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-base bg-surface px-3 py-1.5 text-sm text-color-base hover:border-hover"
        >
          <Printer size={14} /> Print / Export
        </button>
      </div>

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
              tab === t.key
                ? "border-b-2 border-foreground text-color-base"
                : "text-color-muted hover:text-color-base"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {tab === "income"
          ? incomeSections.map((s) => (
              <SectionBlock key={s.code} kind="income" section={s} />
            ))
          : expenseSections.map((s) => (
              <SectionBlock key={s.code} kind="expense" section={s} />
            ))}
      </div>
    </PageWrapper>
  );
}
