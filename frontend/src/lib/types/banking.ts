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
  /** Fund that owns the account; the account head must belong to the same fund. */
  fundId: number;
  accountHeadId: string;
  accountName: string;
  accountNumber: string;
  accountDescription?: string;
  fund?: { code: string; name: string };
  accountHead?: { code: string | null; name: string };
}
export type BankAccountInput = Omit<BankAccount, "bankAccountId" | "fund" | "accountHead">;
