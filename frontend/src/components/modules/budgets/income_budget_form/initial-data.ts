import { emptyCategory, emptyLineItem } from "./factories";
import { IncomeCategory } from "./types";

// Seed content so the form isn't blank on first render. Pass a different
// array via IncomeBudgetForm's `initialCategories` prop to override.
export const initialIncomeCategories: IncomeCategory[] = [
  {
    ...emptyCategory("ক", "Student Fees"),
    lineItems: [
      emptyLineItem("Admission Application Fee"),
      emptyLineItem("Admission / Re-admission / Course Fee"),
      emptyLineItem("Registration Fee"),
    ],
  },
  {
    ...emptyCategory("খ", "Capital Income"),
    showUniversityPayable: false,
    lineItems: [emptyLineItem("Bank Interest")],
  },
];
