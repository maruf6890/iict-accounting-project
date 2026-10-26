"use client";

import { useState } from "react";
import { CheckCircle2, DollarSign, Edit, Edit2, MoreHorizontal, Printer, Receipt, Trash2 } from "lucide-react";
import { SectionBlock } from "./section-block";
import { dummyExpenseSections, dummyIncomeSections } from "./dummy-data";
import { BudgetSection, ExpenseLineItem, IncomeLineItem } from "./types";
import PageWrapper from "@/components/base/PageWrapper";
import PageHeader from "@/components/base/PageHeader";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { GrandTotalCard, PeriodTotals } from "./income_budget_form";

export interface BudgetDetailViewProps {
  /** Defaults to dummy content — pass real data once the API is wired up. */
  incomeSections?: BudgetSection<IncomeLineItem>[];
  expenseSections?: BudgetSection<ExpenseLineItem>[];
  title?: string;
  subtitle?: string;
  onPrint?: () => void;
}


const periodTotals: PeriodTotals = {
  approved: {
    amount: 1250000,
    payable: 100,
  },
  actual: {
    amount: 1300000,
    payable: 100,
  },
  revised: {
    amount: 1350000,
    payable: 100,
  },
  proposed: {
    amount: 1500000,
    payable: 100,
  },
};



export function BudgetDetailView({
  incomeSections = dummyIncomeSections,
  expenseSections = dummyExpenseSections,
  title = "2025-2026 Revised Budget and 2026-2027 Proposed Original Budget ",
  subtitle = "View and manage the income and expenditure budget for the current and upcoming financial years.",
  onPrint,
}: BudgetDetailViewProps) {
  const [tab, setTab] = useState<"income" | "expense">("income");
  const router=useRouter();

  return (
  <PageWrapper>
    
      <PageHeader title={title} description={subtitle}  actions={
         <DropdownMenu> 
         <DropdownMenuTrigger asChild> 
         <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Budget actions" > 
          <MoreHorizontal className="h-4 w-4" />
           </Button>
            </DropdownMenuTrigger>
             <DropdownMenuContent align="end" className="w-56"> 
             <DropdownMenuItem onClick={() => router.push("/budget/1/edit?type=income")}> 
              <Edit className="mr-2 h-4 w-4" /> Edit Income Budget </DropdownMenuItem>
               <DropdownMenuItem onClick={() => router.push("/budget/1/edit?type=expense")}> 
                <Edit className="mr-2 h-4 w-4" /> Edit Expenses Budget </DropdownMenuItem> 
                <DropdownMenuSeparator />
                 <DropdownMenuItem onClick={onPrint}>
                   <Printer className="mr-2 h-4 w-4" /> Print Budget </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => console.log("Approve Budget")}> 
                      <CheckCircle2 className="mr-2 h-4 w-4" /> Approve Budget </DropdownMenuItem> 
                      <DropdownMenuSeparator />
                       <DropdownMenuItem onClick={() => console.log("Delete Budget")} className="text-destructive focus:text-destructive" >
                         <Trash2 className="mr-2 h-4 w-4" /> Delete Budget </DropdownMenuItem> 
                         </DropdownMenuContent>
                          </DropdownMenu>
        
      } />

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
       <div className="mt-4">
        {
          tab === "income" ? (
            <GrandTotalCard totals={periodTotals} title="Total Income" />
          ) : (
            <GrandTotalCard totals={periodTotals} title="Total Expenditure" />
          )
        }
      </div>
    
      
    </PageWrapper>
  );
}
