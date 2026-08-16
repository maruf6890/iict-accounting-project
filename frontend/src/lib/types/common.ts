export interface User {
  userId: number;
  fullName: string;
  email?: string;
  designation?: string;
  isActive: boolean;
  createdAt: string;
}

export type CostCenterMode = "ALLOCATION" | "NONE";
export type AccountGroup = "Assets" | "Liabilities" | "Income" | "Expense";
export type TransactionType = "PAYMENT" | "RECEIVE" | "ADJUSTMENT" | "TRANSFER";
export type VoucherType = "Debit" | "Credit" | "Journal" | "Transfer";
export type TransactionMode = "Bank" | "Cash";

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
