// ============================================================================
// Reports — Ledger
// Uses the existing ChartOfAccount / AccountingPeriod / Voucher
// types — nothing new needed there. Just append these below them.
// ============================================================================

export type LedgerReportFormat = "pdf" | "html";

/** Search Parameter panel state, once validated by ledgerFilterSchema. */
export interface LedgerFilters {
  periodId: number;
  accountId: number;
  dateFrom: Date;
  dateTo: Date;
  reportFormat: LedgerReportFormat;
}

/** One printed row of the ledger (opening balance / transaction / closing balance). */
export interface LedgerEntry {
  id: string;
  slNo: number;
  date: string; // pre-formatted for display, e.g. "23 Nov 23"
  voucherNo: string;
  particulars: string;
  debit: number;
  credit: number;
  balance: number;
  rowType: "opening" | "transaction" | "closing";
}

/** Fully assembled report, ready to render as the printed ledger sheet. */
export interface LedgerReport {
  accountCode: string;
  accountHeadName: string;
  dateFromLabel: string;
  dateToLabel: string;
  entries: LedgerEntry[];
  openingBalance: number;
  closingBalance: number;
  totalDebit: number;
  totalCredit: number;
}