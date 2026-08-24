// src/mock/budget/expense-budgets.mock.ts
import type { BudgetDocument, BudgetListItem } from "@/lib/types/budget";

export const mockExpenseBudgetList: BudgetListItem[] = [
  {
    id: "expense-2026-2027",
    module: "expense",
    title: "Expense budget 2026-2027",
    financialYear: "2026-2027",
    status: "draft",
    updatedAt: "2026-08-18T12:30:00.000Z",
  },
];

export const mockExpenseBudgetDocuments: Record<string, BudgetDocument> = {
  "expense-2026-2027": {
    id: "expense-2026-2027",
    module: "expense",
    title: "Expense budget 2026-2027",
    financialYear: "2026-2027",
    status: "draft",
    createdAt: "2026-08-01T09:00:00.000Z",
    updatedAt: "2026-08-18T12:30:00.000Z",
    details: {},
  },
};
