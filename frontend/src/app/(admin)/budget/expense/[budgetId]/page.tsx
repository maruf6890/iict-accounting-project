import { BudgetWorkspaceView } from "@/components/modules/budget/budget-workspace-view";
import { expenseHeadsConfig, mockExpenseBudgetDocuments } from "@/lib/mock/budget";
import type { BudgetDocument } from "@/lib/types/budget";

interface PageProps {
  params: Promise<{ budgetId: string }>;
  searchParams: Promise<{ title?: string; year?: string }>;
}

export default async function ExpenseBudgetWorkspacePage({
  params,
  searchParams,
}: PageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const existing = mockExpenseBudgetDocuments[resolvedParams.budgetId];

  const document: BudgetDocument =
    existing ?? {
      id: resolvedParams.budgetId,
      module: "expense",
      title: resolvedSearchParams.title ?? "Untitled expense budget",
      financialYear: resolvedSearchParams.year ?? "2026-2027",
      status: "draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      details: {},
    };

  return (
    <BudgetWorkspaceView
      heads={expenseHeadsConfig}
      initialDocument={document}
      defaultTab={existing ? "summary" : "details"}
    />
  );
}
