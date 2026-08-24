import { BudgetListView } from "@/components/modules/budget/budget-list-view";
import { mockExpenseBudgetList } from "@/lib/mock/budget";

export default function ExpenseBudgetListPage() {
  return <BudgetListView module="expense" items={mockExpenseBudgetList} />;
}
