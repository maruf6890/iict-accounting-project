import type { TransactionMode, TransactionType } from "./common";

export interface VoucherDetail {
  voucherDetailId?: number;
  lineNo: number;
  accountId: number;
  debitAmount: number;
  creditAmount: number;
  description?: string;
}

export interface Voucher {
  voucherId: number;
  fundControlId: number;
  periodId: number;
  voucherConfigId: number;
  costCentreId?: number | null;
  transactionType: TransactionType;
  voucherNo: string;
  voucherDate: string;
  postingDate: string;
  fileNo?: string;
  pageNo?: string;
  description?: string;
  payTo?: string;
  transactionMode: TransactionMode;
  bankAccountId?: number | null;
  chequeNo?: string;
  isInstitute: boolean;
  totalAmount: number;
  totalDebit: number;
  totalCredit: number;
  amountInWords?: string;
  isPosted: boolean;
  preparedByUserId?: number | null;
  createdAt: string;
  details: VoucherDetail[];
}

export type VoucherInput = Omit<Voucher, "voucherId" | "createdAt" | "totalDebit" | "totalCredit">;
