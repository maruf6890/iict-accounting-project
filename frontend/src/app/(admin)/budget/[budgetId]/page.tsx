import { BudgetWorkspace } from "@/components/modules/budgets/budget-workspace";

export default async function BudgetDetailPage({ params }: { params: Promise<{ budgetId: string }> }) {
  const { budgetId } = await params;
  return <BudgetWorkspace budgetId={budgetId} />;
}
