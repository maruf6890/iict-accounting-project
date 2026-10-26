import type { AccountType } from "./types";

export const ACCOUNT_TYPE_OPTIONS: { label: string; value: AccountType }[] = [
  { label: "Income", value: "income" },
  { label: "Expense", value: "expense" },
  { label: "Asset", value: "asset" },
  { label: "Liability", value: "liability" },
];

export const ACCOUNT_TYPE_LABEL: Record<AccountType, string> = {
  income: "Income",
  expense: "Expense",
  asset: "Asset",
  liability: "Liability",
};
