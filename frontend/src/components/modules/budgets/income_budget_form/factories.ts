import { nextId } from "./id";
import { IncomeCategory, IncomeGroup, IncomeLineItem, IncomePeriodValue } from "./types";

export function emptyPeriodValue(): IncomePeriodValue {
  return {
    batchLabel: "",
    studentCount: "",
    ratePerHead: "",
    amount: "",
    universityPayablePercent: "20",
  };
}

export function emptyLineItem(name = ""): IncomeLineItem {
  return {
    id: nextId("line"),
    name,
    periods: {
      approved: emptyPeriodValue(),
      actual: emptyPeriodValue(),
      revised: emptyPeriodValue(),
      proposed: emptyPeriodValue(),
    },
  };
}

export function emptyCategory(code = "", name = ""): IncomeCategory {
  return {
    id: nextId("cat"),
    code,
    name,
    showUniversityPayable: true,
    collapsed: false,
    lineItems: [emptyLineItem()],
  };
}

export function emptyGroup(code = "", name = ""): IncomeGroup {
  return {
    id: nextId("grp"),
    code,
    name,
    collapsed: false,
    categories: [emptyCategory()],
  };
}