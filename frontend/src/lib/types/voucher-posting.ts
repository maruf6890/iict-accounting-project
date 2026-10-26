import type { TransactionMode, TransactionType } from "./common";

export interface VoucherPosting {
  voucherId: number;
  transactionType: TransactionType;
  voucherType: string;
  voucherNo: string;
  voucherDate: string;
  postingDate: string;
  description?: string;
  payTo?: string;
  transactionMode: TransactionMode;
  entryMode: "Auto" | "Manual";
  voucherAmount: number;
  isPosted: boolean;
}

export interface VoucherPostingFilter {
  transactionType?: TransactionType;
  voucherDateFrom: string;
  voucherDateTo: string;
  entryMode: "Auto" | "Manual" | "All";
  isPosted?: boolean;
}

export interface VoucherPostingActionInput {
  voucherIds: number[];
  action: "POST" | "UNPOST";
}