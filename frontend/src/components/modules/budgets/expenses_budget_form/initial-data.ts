import { emptyCategory, emptyGroup, emptyLineItem } from "./factories";
import { ExpenseGroup } from "./types";

// Seed content so the form isn't blank on first render. Pass a different
// array via ExpenseBudgetForm's `initialGroups` prop to override.
export const initialExpenseGroups: ExpenseGroup[] = [
  {
    ...emptyGroup("A", "General Expenditure"),
    categories: [
      {
        ...emptyCategory("ক", "Academic & Revenue Expenditure"),
        lineItems: [
          emptyLineItem("Admission Test Expenses"),
          emptyLineItem("Teachers' Remuneration"),
          emptyLineItem("Officers'/Staff Remuneration"),
        ],
      },
      {
        ...emptyCategory("খ", "Capital Expenditure"),
        lineItems: [
          emptyLineItem("Furniture & Fixtures"),
          emptyLineItem("Computer & Computer Equipment"),
        ],
      },
      {
        ...emptyCategory("গ", "Other Expenditure"),
        lineItems: [emptyLineItem("Bank Charge"), emptyLineItem("Contingency Expenses")],
      },
    ],
  },
];