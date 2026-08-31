// src/mock/budget/expense-budgets.mock.ts
import type { BudgetDocument, BudgetListItem } from "@/lib/types/budget";

export const mockExpenseBudgetList: BudgetListItem[] = [
  {
    id: "expense-2026-2027",
    title: "Expense budget 2026-2027",
    financialYear: "2026-2027",
    status: "draft",
    updatedAt: "2026-08-18T12:30:00.000Z",
  },
];

