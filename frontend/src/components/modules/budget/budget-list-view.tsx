"use client";

import { useRouter } from "next/navigation";
import { AddBudgetModal } from "./components/add-budget-modal";
import { BudgetListCard } from "./components/budget-list-card";
import type { BudgetListItem, BudgetModule } from "@/lib/types/budget";
import type { CreateBudgetInput } from "@/lib/schemas/budget";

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
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-medium">
          {module === "income" ? "IICT Income" : "Expense"} budgets
        </h1>
        <AddBudgetModal module={module} onCreate={handleCreate} />
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No budgets yet. Create one to get started.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <BudgetListCard key={item.id} item={item} onDownload={handleDownload} />
          ))}
        </div>
      )}
    </div>
  );
}
