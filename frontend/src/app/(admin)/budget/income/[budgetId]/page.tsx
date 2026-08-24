import { BudgetWorkspaceView } from "@/components/modules/budget/budget-workspace-view";
import { incomeHeadsConfig, mockIncomeBudgetDocuments } from "@/lib/mock/budget";
import type { BudgetDocument } from "@/lib/types/budget";

interface PageProps {
  params: Promise<{ budgetId: string }>;
  searchParams: Promise<{ title?: string; year?: string }>;
}

export default async function IncomeBudgetWorkspacePage({
  params,
  searchParams,
}: PageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const existing = mockIncomeBudgetDocuments[resolvedParams.budgetId];

  const document: BudgetDocument =
    existing ?? {
      id: resolvedParams.budgetId,
      module: "income",
      title: resolvedSearchParams.title ?? "Untitled income budget",
      financialYear: resolvedSearchParams.year ?? "2026-2027",
      status: "draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      details: {},
    };

  return (
    <BudgetWorkspaceView
      heads={incomeHeadsConfig}
      initialDocument={document}
      defaultTab={existing ? "summary" : "details"}
    />
  );
}
