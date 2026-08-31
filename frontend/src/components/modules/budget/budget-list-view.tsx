"use client";

import { useRouter } from "next/navigation";
import { AddBudgetModal } from "./components/add-budget-modal";
import BudgetListTable from "./components/budget-list-table";
import type { BudgetListItem, BudgetModule } from "@/lib/types/budget";
import type { CreateBudgetInput } from "@/lib/schemas/budget";
import { EmptyState } from "@/components/base/EmptyState";
import { FileText } from "lucide-react";
import { PageHeader } from "@/components/base/PageHeader";
import PageWrapper from "@/components/base/PageWrapper";
import { useState } from "react";

interface BudgetListViewProps {
  module: BudgetModule;
  items: BudgetListItem[];
}

export function BudgetListView({ module, items }: BudgetListViewProps) {
  const router = useRouter();
  const[budgets, setBudgets] = useState<BudgetListItem[]>(items);

  function handleCreate(input: CreateBudgetInput) {

    const id = `${module}-${input.financialYear}-${crypto.randomUUID().slice(0, 6)}`;
    setBudgets((prev) => [ { 
      title: input.title, 
      titleBn: input.titleBn,
       financialYear: input.financialYear, id, status: "draft",
        createdAt: new Date().toISOString() ,
        updatedAt: new Date().toISOString() },...prev
      ]);
  }

  function handleDownload(item: BudgetListItem) {
    // Placeholder until the backend exposes an export endpoint.
    console.log("Download requested for", item.id);
  }

  return (
   <PageWrapper>
 <PageHeader
    title="Budgets"
    description="Manage your income and expense budgets for the current and upcoming financial years."
    actions={<AddBudgetModal module={module} onCreate={handleCreate} />}
    />

      {budgets.length === 0 ? (
        <EmptyState
  icon={FileText}
  title="No budget lines yet"
  description="Add a line item to start building this year's budget."
/>
      ) : (
       <BudgetListTable items={budgets} onDownload={handleDownload} />
      )}
  </PageWrapper>
  );
}
