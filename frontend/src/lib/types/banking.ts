export interface Bank {
  bankId: number;
  bankName: string;
  bankCode: string;
  status: "ACTIVE" | "INACTIVE";
}
export type BankInput = Omit<Bank, "bankId">;

export interface BankBranch {
  branchId: number;
  bankId: number;
  branchName: string;
  address?: string;
  contact?: string;
  email?: string;
}
export type BankBranchInput = Omit<BankBranch, "branchId">;

export interface BankAccount {
  bankAccountId: number;
  branchId: number;
  fundControlId: number;
  chartOfAccountId: number;
  accountName: string;
  accountNumber: string;
  accountDescription?: string;
}
export type BankAccountInput = Omit<BankAccount, "bankAccountId">;
