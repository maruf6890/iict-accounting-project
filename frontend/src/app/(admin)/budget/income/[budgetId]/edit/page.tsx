import { ExpenseBudgetForm } from "@/components/modules/budgets/expenses_budget_form";
import { IncomeBudgetForm } from "@/components/modules/budgets/income_budget_form/income-budget-form";
interface PageProps {
  searchParams: Promise<{ type: "income" | "expense" }>;
}
export default async function BudgetEditFormPage({searchParams}: PageProps) {
    const search_params = await searchParams  || { type: "income" };
    console.log("resolvedSearchParams", search_params.type);


   const mockIncomeTotals = {
      approved: 15105998,
      actual: 9751892,
    revised: 9915892,
      proposed: 13898000,
    };
    if (search_params.type === "expense") {
      return <ExpenseBudgetForm incomeTotals={mockIncomeTotals} />;
    }
  
    return <IncomeBudgetForm />;
}