import { emptyCategory, emptyGroup, emptyLineItem } from "./factories";
import { IncomeGroup } from "./types";

// Seed content so the form isn't blank on first render. Pass a different
// array via IncomeBudgetForm's `initialGroups` prop to override.
export const initialIncomeGroups: IncomeGroup[] = [
  {
    ...emptyGroup("A", "General Income"),
    categories: [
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
    ],
  },
];