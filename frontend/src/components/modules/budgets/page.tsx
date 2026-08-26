import { BudgetDetailView } from "@/components/budget/detail";

export default function BudgetDetailPage() {
  // Renders with its built-in dummy data. Once wired to the API, pass
  // incomeSections / expenseSections props fetched from
  // GET /api/budget-documents/{id} instead.
  return <BudgetDetailView />;
}
