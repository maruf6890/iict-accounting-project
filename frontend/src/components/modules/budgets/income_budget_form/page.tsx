import { IncomeBudgetForm } from "@/components/budget/income";

export default function IncomeBudgetPage() {
  // Renders with its built-in seed data. Once wired to the API, pass
  // initialCategories from GET /api/budget-documents/{id} and use onChange
  // to sync edits back (debounced, or on an explicit Save action).
  return <IncomeBudgetForm />;
}
