import { BudgetEditor } from "@/components/modules/budgets/budget-editor";

interface PageProps {
  params: Promise<{ budgetId: string }>;
  searchParams: Promise<{ type?: string }>;
}

export default async function BudgetEditPage({ params, searchParams }: PageProps) {
  const [{ budgetId }, { type }] = await Promise.all([params, searchParams]);
  return <BudgetEditor budgetId={budgetId} type={type === "expense" ? "expense" : "income"} />;
}
