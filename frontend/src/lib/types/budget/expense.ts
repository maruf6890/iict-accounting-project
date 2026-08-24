// src/types/budget/expense.ts
import type { HeadConfig } from "./common";

// Only one head is defined in the source data so far: Academic & Revenue
// Expenses. Add further heads here if/when they're provided.
export type ExpenseHeadCode = "ACADEMIC_REVENUE";

export type ExpenseSubheadCode =
  | "3221101"
  | "3257102"
  | "3221103"
  | "3111104"
  | "3244105"
  | "3221106"
  | "3255107"
  | "3255108"
  | "3258109"
  | "3258110"
  | "4113111"
  | "3211112"
  | "3257113"
  | "3221114"
  | "3221115";

export type ExpenseHeadConfig = HeadConfig & { code: ExpenseHeadCode };
