import type {
  AccountingPeriod,
  Bank,
  BankAccount,
  BankBranch,
  ChartOfAccount,
  CostCentre,
  FundControl,
  User,
  Voucher,
  VoucherConfiguration,
} from "@/lib/types";
import { VoucherPosting } from "../types/voucher-posting";
import { LedgerEntry, LedgerFilters, LedgerReport } from "../types/report-ledger";

// In-memory mock database, seeded with data from the project screenshots.
// Swap this module for real DB/ORM calls (see schema.sql) when wiring a backend.

export const users: User[] = [
  { userId: 1, fullName: "Dipok Paul", email: "dipok.paul@sust.edu", designation: "Accounts Officer", isActive: true, createdAt: "2023-01-01" },
  { userId: 2, fullName: "Md. Rahim Uddin", email: "rahim@sust.edu", designation: "Assistant Accountant", isActive: true, createdAt: "2023-01-01" },
];

export const fundControls: FundControl[] = [
  {
    fundControlId: 1,
    code: "78754",
    fundControlName: "Further Development of SUST",
    remarks: "UGC ADP-funded development project, includes IICT Building Extension (4th-9th Floor).",
    isPlanningAndDevelopment: true,
    costCenterMode: "NONE",
    isActive: true,
    assignedEmployeeIds: [1],
    createdAt: "2017-01-01",
  },
  { fundControlId: 2, code: "10001", fundControlName: "Revenue", remarks: "", isPlanningAndDevelopment: false, costCenterMode: "NONE", isActive: true, assignedEmployeeIds: [], createdAt: "2017-01-01" },
  { fundControlId: 3, code: "10002", fundControlName: "Capital Fund", remarks: "", isPlanningAndDevelopment: false, costCenterMode: "NONE", isActive: true, assignedEmployeeIds: [], createdAt: "2017-01-01" },
  { fundControlId: 4, code: "10003", fundControlName: "Benevolent Fund", remarks: "", isPlanningAndDevelopment: false, costCenterMode: "NONE", isActive: true, assignedEmployeeIds: [], createdAt: "2017-01-01" },
  { fundControlId: 5, code: "10004", fundControlName: "Provident Fund", remarks: "", isPlanningAndDevelopment: false, costCenterMode: "NONE", isActive: true, assignedEmployeeIds: [], createdAt: "2017-01-01" },
];

export const chartOfAccounts: ChartOfAccount[] = [
  { accountId: 1, fundControlId: 1, parentAccountId: null, accountLevel: 1, accountHead: "Asset", accountCode: "10000", accountGroup: "Assets", isControlHead: true, openingBalance: 0, createdAt: "2017-01-01" },
  { accountId: 2, fundControlId: 1, parentAccountId: 1, accountLevel: 2, accountHead: "Bank Account", accountCode: "10100", accountGroup: "Assets", isControlHead: true, openingBalance: 0, createdAt: "2017-01-01" },
  { accountId: 3, fundControlId: 1, parentAccountId: 2, accountLevel: 3, accountHead: "Sonali-5632502000265", accountCode: "0200265", ugcCode: "00001", accountGroup: "Assets", isControlHead: false, openingBalance: 0, createdAt: "2017-01-01" },
  { accountId: 4, fundControlId: 1, parentAccountId: 1, accountLevel: 2, accountHead: "Advance", accountCode: "10200", accountGroup: "Assets", isControlHead: true, openingBalance: 0, createdAt: "2017-01-01" },
  { accountId: 5, fundControlId: 1, parentAccountId: null, accountLevel: 1, accountHead: "Liabilities", accountCode: "20000", accountGroup: "Liabilities", isControlHead: true, openingBalance: 0, createdAt: "2017-01-01" },
  { accountId: 6, fundControlId: 1, parentAccountId: 5, accountLevel: 2, accountHead: "Loan (Capital Fund)", accountCode: "20100", accountGroup: "Liabilities", isControlHead: false, openingBalance: 0, createdAt: "2017-01-01" },
  { accountId: 7, fundControlId: 1, parentAccountId: null, accountLevel: 1, accountHead: "Income", accountCode: "30000", accountGroup: "Income", isControlHead: true, openingBalance: 0, createdAt: "2017-01-01" },
  { accountId: 8, fundControlId: 1, parentAccountId: null, accountLevel: 1, accountHead: "Expense", accountCode: "40000", accountGroup: "Expense", isControlHead: true, openingBalance: 0, createdAt: "2017-01-01" },
  { accountId: 9, fundControlId: 1, parentAccountId: 8, accountLevel: 2, accountHead: "IICT Building Extension (4th-9th Floor)", accountCode: "40100", accountGroup: "Expense", isControlHead: false, openingBalance: 0, createdAt: "2017-01-01" },
  { accountId: 10, fundControlId: 1, parentAccountId: 8, accountLevel: 2, accountHead: "VAT", accountCode: "40200", accountGroup: "Expense", isControlHead: false, openingBalance: 0, createdAt: "2017-01-01" },
  { accountId: 11, fundControlId: 1, parentAccountId: 8, accountLevel: 2, accountHead: "Tax", accountCode: "40300", accountGroup: "Expense", isControlHead: false, openingBalance: 0, createdAt: "2017-01-01" },
];

export const costCentres: CostCentre[] = [
  { costCentreId: 1, code: "01", name: "Default Cost Center", isInstitute: false, paAmount: 0, createdAt: "2017-01-01" },
  { costCentreId: 2, code: "98775", name: "IICT", isInstitute: true, paAmount: 0, remarks: "Institute of Information and Communication Technology", createdAt: "2017-01-01" },
];

export const accountingPeriods: AccountingPeriod[] = [
  { periodId: 1, yearName: "2017-2018", periodStart: "2017-07-01", periodEnd: "2018-06-30", isClosed: true, createdAt: "2017-01-01" },
  { periodId: 2, yearName: "2022-2023", periodStart: "2022-07-01", periodEnd: "2023-06-30", isClosed: true, createdAt: "2017-01-01" },
  { periodId: 3, yearName: "2023-2024", periodStart: "2023-07-01", periodEnd: "2024-06-30", isClosed: false, createdAt: "2017-01-01" },
  { periodId: 4, yearName: "2024-2025", periodStart: "2024-07-01", periodEnd: "2025-06-30", isClosed: false, createdAt: "2017-01-01" },
];

export const banks: Bank[] = [
  { bankId: 1, bankName: "Sonali Bank", bankCode: "1005", status: "ACTIVE" },
  { bankId: 2, bankName: "Pubali Bank", bankCode: "1010", status: "ACTIVE" },
  { bankId: 3, bankName: "Dutch-Bangla Bank Ltd. (DBBL)", bankCode: "1090", status: "INACTIVE" },
  { bankId: 4, bankName: "Janata Bank", bankCode: "1001", status: "ACTIVE" },
  { bankId: 5, bankName: "Agrani Bank", bankCode: "1002", status: "ACTIVE" },
];

export const bankBranches: BankBranch[] = [
  { branchId: 1, bankId: 1, branchName: "SUST", address: "Shahjalal University of Science & Technology, Sylhet", contact: "0821-713100", email: "sust@sonalibank.com" },
  { branchId: 2, bankId: 1, branchName: "Sylhet Main", address: "Zindabazar, Sylhet", contact: "0821-713101", email: "sylhet@sonalibank.com" },
  { branchId: 3, bankId: 2, branchName: "SURMA", address: "Surma, Sylhet", contact: "0821-713102", email: "surma@pubalibank.com" },
  { branchId: 4, bankId: 2, branchName: "Sylhet Branch", address: "Ambarkhana, Sylhet", contact: "0821-713103", email: "sylhet@pubalibank.com" },
  { branchId: 5, bankId: 3, branchName: "SUST", address: "Shahjalal University of Science & Technology, Sylhet", contact: "0821-713104", email: "sust@dbbl.com" },
];

export const bankAccounts: BankAccount[] = [
  { bankAccountId: 1, branchId: 1, fundControlId: 1, chartOfAccountId: 3, accountName: "SUST Operating Account", accountNumber: "5632502000265", accountDescription: "Further Development of SUST fund account" },
  { bankAccountId: 2, branchId: 1, fundControlId: 1, chartOfAccountId: 4, accountName: "SUST Development Account", accountNumber: "5632502000266", accountDescription: "Development and infrastructure fund account" },
  { bankAccountId: 3, branchId: 2, fundControlId: 2, chartOfAccountId: 5, accountName: "Sylhet Main Operating Account", accountNumber: "5632502000267", accountDescription: "General operating fund account" },
  { bankAccountId: 4, branchId: 3, fundControlId: 3, chartOfAccountId: 6, accountName: "Surma Operating Account", accountNumber: "5632502000268", accountDescription: "General banking and operating account" },
  { bankAccountId: 5, branchId: 4, fundControlId: 3, chartOfAccountId: 7, accountName: "Sylhet Branch Savings Account", accountNumber: "5632502000269", accountDescription: "Savings and reserve fund account" },
  { bankAccountId: 6, branchId: 5, fundControlId: 4, chartOfAccountId: 8, accountName: "SUST Current Account", accountNumber: "5632502000270", accountDescription: "Current account for institutional transactions" },
];

export const voucherConfigurations: VoucherConfiguration[] = [
  { voucherConfigId: 1, fundControlId: 1, periodId: 3, transactionType: "RECEIVE", voucherType: "Credit", startingNo: 1, numberLength: 5, prefix: "RV", separator: "#", autoNumbering: true, newNoEveryYear: true, commonDescription: true, eachAmountDescription: true, preparedByInfo: true, useFinancialYearSuffix: true },
  { voucherConfigId: 2, fundControlId: 1, periodId: 3, transactionType: "PAYMENT", voucherType: "Debit", startingNo: 1, numberLength: 5, prefix: "PV", separator: "#", autoNumbering: true, newNoEveryYear: true, commonDescription: true, eachAmountDescription: true, preparedByInfo: true, useFinancialYearSuffix: true },
  { voucherConfigId: 3, fundControlId: 1, periodId: 3, transactionType: "ADJUSTMENT", voucherType: "Journal", startingNo: 1, numberLength: 5, prefix: "JV", separator: "#", autoNumbering: false, newNoEveryYear: true, commonDescription: true, eachAmountDescription: true, preparedByInfo: true, useFinancialYearSuffix: true },
  { voucherConfigId: 4, fundControlId: 1, periodId: 3, transactionType: "TRANSFER", voucherType: "Transfer", startingNo: 1, numberLength: 5, prefix: "TR", separator: "#", autoNumbering: true, newNoEveryYear: true, commonDescription: true, eachAmountDescription: true, preparedByInfo: true, useFinancialYearSuffix: true },
];

export const vouchers: Voucher[] = [
  {
    voucherId: 1,
    fundControlId: 1,
    periodId: 3,
    voucherConfigId: 1,
    costCentreId: null,
    transactionType: "RECEIVE",
    voucherNo: "RV No. 1",
    voucherDate: "2023-11-09",
    postingDate: "2023-11-09",
    description: "ADP Grant received from Bangladesh University Grant Commission (UGC)",
    payTo: "Bangladesh University Grant Commission",
    transactionMode: "Bank",
    bankAccountId: 1,
    isInstitute: false,
    totalAmount: 198450000,
    totalDebit: 198450000,
    totalCredit: 198450000,
    amountInWords: "Taka Nineteen Crore Eighty Four Lakh Fifty Thousand Only",
    isPosted: true,
    preparedByUserId: 1,
    createdAt: "2023-11-09",
    details: [
      { lineNo: 1, accountId: 3, debitAmount: 198450000, creditAmount: 0, description: "Sonali Bank a/c 5632502000265" },
      { lineNo: 2, accountId: 6, debitAmount: 0, creditAmount: 198450000, description: "UGC ADP Grant" },
    ],
  },

  {
    voucherId: 2,
    fundControlId: 1,
    periodId: 3,
    voucherConfigId: 2,
    costCentreId: 2,
    transactionType: "PAYMENT",
    voucherNo: "PV No. 11",
    voucherDate: "2023-08-17",
    postingDate: "2023-08-17",
    description: "IICT Building Extension construction work",
    payTo: "M/S Sabera & Bros",
    transactionMode: "Bank",
    bankAccountId: 1,
    isInstitute: true,
    totalAmount: 25000000,
    totalDebit: 25000000,
    totalCredit: 25000000,
    isPosted: false,
    preparedByUserId: 1,
    createdAt: "2023-08-17",
    details: [
      { lineNo: 1, accountId: 9, debitAmount: 25000000, creditAmount: 0, description: "Construction - IICT Building Extension" },
      { lineNo: 2, accountId: 3, debitAmount: 0, creditAmount: 25000000, description: "Sonali Bank a/c 5632502000265" },
    ],
  },

  {
    voucherId: 3,
    fundControlId: 1,
    periodId: 3,
    voucherConfigId: 2,
    costCentreId: null,
    transactionType: "PAYMENT",
    voucherNo: "PV No. 126",
    voucherDate: "2024-06-30",
    postingDate: "2024-06-30",
    description: "VAT June 2024",
    payTo: "Govt. Treasury Account",
    transactionMode: "Bank",
    bankAccountId: 1,
    isInstitute: false,
    totalAmount: 1250000,
    totalDebit: 1250000,
    totalCredit: 1250000,
    isPosted: false,
    preparedByUserId: 1,
    createdAt: "2024-06-30",
    details: [
      { lineNo: 1, accountId: 10, debitAmount: 1250000, creditAmount: 0, description: "VAT June 2024" },
      { lineNo: 2, accountId: 3, debitAmount: 0, creditAmount: 1250000, description: "Sonali Bank a/c 5632502000265" },
    ],
  },

  {
    voucherId: 4,
    fundControlId: 1,
    periodId: 3,
    voucherConfigId: 3,
    costCentreId: null,
    transactionType: "ADJUSTMENT",
    voucherNo: "JV No. 5",
    voucherDate: "2024-07-15",
    postingDate: "2024-07-15",
    description: "Year-end account adjustment",
    payTo: "IICT Accounting",
    transactionMode: "Cash",
    bankAccountId: null,
    isInstitute: true,
    totalAmount: 500000,
    totalDebit: 500000,
    totalCredit: 500000,
    isPosted: false,
    preparedByUserId: 1,
    createdAt: "2024-07-15",
    details: [
      { lineNo: 1, accountId: 10, debitAmount: 500000, creditAmount: 0, description: "Adjustment expense" },
      { lineNo: 2, accountId: 6, debitAmount: 0, creditAmount: 500000, description: "Adjustment income" },
    ],
  },
];

export const voucherPostings: VoucherPosting[] = vouchers.map((v) => {
  const fc = fundControls.find((f) => f.fundControlId === v.fundControlId);
  const cfg = voucherConfigurations.find(
    (c) => c.voucherConfigId === v.voucherConfigId
  );

  return {
    voucherId: v.voucherId,
    fundControlId: v.fundControlId,
    fundControlName: fc?.fundControlName ?? "—",
    transactionType: v.transactionType,
    voucherType: cfg?.voucherType ?? v.transactionType,
    voucherNo: v.voucherNo,
    voucherDate: v.voucherDate,
    postingDate: v.postingDate,
    description: v.description,
    payTo: v.payTo,
    transactionMode: v.transactionMode,
    entryMode: cfg?.autoNumbering ? "Auto" : "Manual",
    voucherAmount: v.totalAmount,
    isPosted: v.isPosted,
  };
});

// Reports — Ledger
// Derived straight from `vouchers[].details`, `chartOfAccounts`, and
// `fundControls` — no separate ledger dataset to keep in sync.
// ============================================================================

function formatLedgerDate(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "2-digit" });
}

export function getFinancialYearOptions() {
  return accountingPeriods.map((p) => ({ label: p.yearName, value: String(p.periodId) }));
}

export function getFundControlOptions() {
  return fundControls
    .filter((fc) => fc.isActive)
    .map((fc) => ({ label: fc.fundControlName, value: String(fc.fundControlId) }));
}

/** Only leaf account heads (isControlHead: false) can actually receive postings. */
export function getAccountHeadOptions(fundControlId?: number) {
  return chartOfAccounts
    .filter((a) => (!fundControlId ? true : a.fundControlId === fundControlId) && !a.isControlHead)
    .map((a) => ({ label: a.accountHead, value: String(a.accountId) }));
}

/**
 * Builds the printed ledger for one Fund Control + Account Head over a date
 * range: Opening Balance, each posted voucher line touching that account
 * (sorted by posting date), then Closing Balance — matching the University
 * Automation Software ledger report layout.
 */
export function getLedgerReport(filters: LedgerFilters): LedgerReport | null {
  const fundControl = fundControls.find((fc) => fc.fundControlId === filters.fundControlId);
  const account = chartOfAccounts.find(
    (a) => a.accountId === filters.accountId && a.fundControlId === filters.fundControlId
  );
  if (!fundControl || !account) return null;

  // Flatten every posted voucher line that hits this account into one list.
  const lines = vouchers
    .filter((v) => v.fundControlId === fundControl.fundControlId && v.isPosted)
    .flatMap((v) =>
      v.details
        .filter((d) => d.accountId === account.accountId)
        .map((d) => ({
          date: v.postingDate,
          voucherNo: v.voucherNo,
          particulars: d.description || v.description || v.payTo || "",
          debit: d.debitAmount,
          credit: d.creditAmount,
        }))
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  const priorLines = lines.filter((l) => new Date(l.date) < filters.dateFrom);
  const openingBalance = priorLines.reduce(
    (balance, l) => balance + l.debit - l.credit,
    account.openingBalance
  );

  const inRangeLines = lines.filter((l) => {
    const d = new Date(l.date);
    return d >= filters.dateFrom && d <= filters.dateTo;
  });

  const entries: LedgerEntry[] = [
    {
      id: "opening",
      slNo: 0,
      date: "",
      voucherNo: "",
      particulars: "Opening Balance",
      debit: 0,
      credit: 0,
      balance: openingBalance,
      rowType: "opening",
    },
  ];

  let runningBalance = openingBalance;
  let totalDebit = 0;
  let totalCredit = 0;

  inRangeLines.forEach((l, index) => {
    runningBalance += l.debit - l.credit;
    totalDebit += l.debit;
    totalCredit += l.credit;
    entries.push({
      id: `${l.voucherNo}-${index}`,
      slNo: index + 1,
      date: formatLedgerDate(l.date),
      voucherNo: l.voucherNo,
      particulars: l.particulars,
      debit: l.debit,
      credit: l.credit,
      balance: runningBalance,
      rowType: "transaction",
    });
  });

  entries.push({
    id: "closing",
    slNo: 0,
    date: "",
    voucherNo: "",
    particulars: "Closing Balance",
    debit: totalDebit,
    credit: totalCredit,
    balance: runningBalance,
    rowType: "closing",
  });

  return {
    fundControlName: fundControl.fundControlName,
    accountCode: account.accountCode,
    accountHeadName: account.accountHead,
    dateFromLabel: formatLedgerDate(filters.dateFrom),
    dateToLabel: formatLedgerDate(filters.dateTo),
    entries,
    openingBalance,
    closingBalance: runningBalance,
    totalDebit,
    totalCredit,
  };
}

let nextId = {
  fundControl: fundControls.length + 1,
  chartOfAccount: chartOfAccounts.length + 1,
  costCentre: costCentres.length + 1,
  period: accountingPeriods.length + 1,
  bank: banks.length + 1,
  branch: bankBranches.length + 1,
  bankAccount: bankAccounts.length + 1,
  voucherConfig: voucherConfigurations.length + 1,
  voucher: vouchers.length + 1,
};

export function nextIdFor(key: keyof typeof nextId): number {
  return nextId[key]++;
}
