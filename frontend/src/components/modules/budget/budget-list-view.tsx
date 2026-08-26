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

interface BudgetListViewProps {
  module: BudgetModule;
  items: BudgetListItem[];
}

export function BudgetListView({ module, items }: BudgetListViewProps) {
  const router = useRouter();

  function handleCreate(input: CreateBudgetInput) {
    // Mock-data phase: generate a client-side id and jump straight into
    // the workspace. Once the backend is connected this becomes a
    // create-budget mutation that returns the real id.
    const id = `${module}-${input.financialYear}-${crypto.randomUUID().slice(0, 6)}`;
    router.push(`/budget/${module}/${id}?title=${encodeURIComponent(input.title)}&year=${input.financialYear}`);
  }

  function handleDownload(item: BudgetListItem) {
    // Placeholder until the backend exposes an export endpoint.
    console.log("Download requested for", item.id);
  }

  return (
   <PageWrapper>
 <PageHeader
    title={`${module === "income" ? "IICT Income" : "Expense"} budgets`}
    description="Manage All budgets"
    actions={<AddBudgetModal module={module} onCreate={handleCreate} />}
    />

      {items.length === 0 ? (
        <EmptyState
  icon={FileText}
  title="No budget lines yet"
  description="Add a line item to start building this year's budget."
/>
      ) : (
       <BudgetListTable items={items} onDownload={handleDownload} />
      )}
  </PageWrapper>
  );
}
