import { nextId } from "./id";
import { ExpenseCategory, ExpenseGroup, ExpenseLineItem, ExpensePeriodValue } from "./types";

export function emptyPeriodValue(): ExpensePeriodValue {
  return {
    batchLabel: "",
    quantity: "",
    unitLabel: "",
    rate: "",
    amount: "",
  };
}

export function emptyLineItem(name = ""): ExpenseLineItem {
  return {
    id: nextId("line"),
    name,
    fundingSource: "Own Fund",
    periods: {
      approved: emptyPeriodValue(),
      actual: emptyPeriodValue(),
      revised: emptyPeriodValue(),
      proposed: emptyPeriodValue(),
    },
  };
}

export function emptyCategory(code = "", name = ""): ExpenseCategory {
  return {
    id: nextId("cat"),
    code,
    name,
    collapsed: false,
    lineItems: [emptyLineItem()],
  };
}

export function emptyGroup(code = "", name = ""): ExpenseGroup {
  return {
    id: nextId("grp"),
    code,
    name,
    collapsed: false,
    categories: [emptyCategory()],
  };
}