import { BudgetListView } from "@/components/modules/budget/budget-list-view";
import { mockIncomeBudgetList } from "@/lib/mock/budget";

export default function IncomeBudgetListPage() {
  return <BudgetListView module="income" items={mockIncomeBudgetList} />;
}
