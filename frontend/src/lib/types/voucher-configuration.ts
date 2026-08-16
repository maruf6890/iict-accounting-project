import type { TransactionType, VoucherType } from "./common";

export interface VoucherConfiguration {
  voucherConfigId: number;
  fundControlId: number;
  periodId: number;
  transactionType: TransactionType;
  voucherType: VoucherType;
  startingNo: number;
  numberLength: number;
  prefix?: string;
  suffix?: string;
  separator?: string;
  autoNumbering: boolean;
  newNoEveryYear: boolean;
  commonDescription: boolean;
  eachAmountDescription: boolean;
  preparedByInfo: boolean;
  useFinancialYearSuffix: boolean;
}

export type VoucherConfigurationInput = Omit<VoucherConfiguration, "voucherConfigId">;
