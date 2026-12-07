import { BudgetEditor, type EditorTab } from "@/components/modules/budgets/budget-editor";

interface PageProps {
  params: Promise<{ budgetId: string }>;
  searchParams: Promise<{ tab?: string; type?: string }>;
}

const TABS: EditorTab[] = ["details", "income", "expense"];

export default async function BudgetEditPage({ params, searchParams }: PageProps) {
  const [{ budgetId }, { tab, type }] = await Promise.all([params, searchParams]);
  // ?type= is what the old separate income and expense edit links used.
  const wanted = (tab ?? type) as EditorTab;
  return <BudgetEditor budgetId={budgetId} initialTab={TABS.includes(wanted) ? wanted : "details"} />;
}
