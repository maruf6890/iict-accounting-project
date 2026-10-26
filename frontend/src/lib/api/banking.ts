import { backendClient } from "./backend";
import type { Bank, BankInput, BankBranch, BankBranchInput, BankAccount, BankAccountInput } from "@/lib/types";

// The backend uses id/name/isActive; these adapters keep the shapes the banking screens already use.

interface BackendBank {
  id: number;
  code: string;
  name: string;
  isActive: boolean;
}

interface BackendBranch {
  id: number;
  bankId: number;
  name: string;
  address: string | null;
  contact: string | null;
  email: string | null;
}

interface BackendBankAccount {
  id: number;
  branchId: number;
  fundId: number;
  fund: { code: string; name: string };
  accountHeadId: string;
  accountHead: { code: string | null; name: string };
  accountName: string;
  accountNumber: string;
  description: string | null;
}

const toBank = (b: BackendBank): Bank => ({
  bankId: b.id,
  bankCode: b.code,
  bankName: b.name,
  status: b.isActive ? "ACTIVE" : "INACTIVE",
});
const fromBank = (b: BankInput) => ({ code: b.bankCode, name: b.bankName, isActive: b.status === "ACTIVE" });

const toBranch = (b: BackendBranch): BankBranch => ({
  branchId: b.id,
  bankId: b.bankId,
  branchName: b.name,
  address: b.address ?? undefined,
  contact: b.contact ?? undefined,
  email: b.email ?? undefined,
});
const fromBranch = (b: BankBranchInput) => ({
  name: b.branchName,
  address: b.address || null,
  contact: b.contact || null,
  email: b.email || null,
});

const toBankAccount = (a: BackendBankAccount): BankAccount => ({
  bankAccountId: a.id,
  branchId: a.branchId,
  fundId: a.fundId,
  accountHeadId: a.accountHeadId,
  accountName: a.accountName,
  accountNumber: a.accountNumber,
  accountDescription: a.description ?? undefined,
  fund: a.fund,
  accountHead: a.accountHead,
});
const fromBankAccount = (a: BankAccountInput) => ({
  branchId: a.branchId,
  fundId: a.fundId,
  accountHeadId: a.accountHeadId,
  accountName: a.accountName,
  accountNumber: a.accountNumber,
  description: a.accountDescription || null,
});

export const bankApi = {
  list: async () => (await backendClient.get<BackendBank[]>("/banks")).map(toBank),
  create: async (data: BankInput) => toBank(await backendClient.post<BackendBank>("/banks", fromBank(data))),
  update: async (id: number, data: BankInput) =>
    toBank(await backendClient.patch<BackendBank>(`/banks/${id}`, fromBank(data))),
  remove: (id: number) => backendClient.delete<void>(`/banks/${id}`),
};

export const bankBranchApi = {
  list: async (bankId?: number) =>
    (await backendClient.get<BackendBranch[]>(`/bank-branches${bankId ? `?bankId=${bankId}` : ""}`)).map(toBranch),
  create: async (data: BankBranchInput) =>
    toBranch(await backendClient.post<BackendBranch>("/bank-branches", { bankId: data.bankId, ...fromBranch(data) })),
  // A branch can't move to another bank, so bankId is not sent on update.
  update: async (id: number, data: BankBranchInput) =>
    toBranch(await backendClient.patch<BackendBranch>(`/bank-branches/${id}`, fromBranch(data))),
  remove: (id: number) => backendClient.delete<void>(`/bank-branches/${id}`),
};

export const bankAccountApi = {
  list: async (filter: { branchId?: number; fundId?: number } = {}) => {
    const qs = new URLSearchParams();
    if (filter.branchId) qs.set("branchId", String(filter.branchId));
    if (filter.fundId) qs.set("fundId", String(filter.fundId));
    const suffix = qs.toString() ? `?${qs}` : "";
    return (await backendClient.get<BackendBankAccount[]>(`/bank-accounts${suffix}`)).map(toBankAccount);
  },
  create: async (data: BankAccountInput) =>
    toBankAccount(await backendClient.post<BackendBankAccount>("/bank-accounts", fromBankAccount(data))),
  update: async (id: number, data: BankAccountInput) =>
    toBankAccount(await backendClient.patch<BackendBankAccount>(`/bank-accounts/${id}`, fromBankAccount(data))),
  remove: (id: number) => backendClient.delete<void>(`/bank-accounts/${id}`),
};
