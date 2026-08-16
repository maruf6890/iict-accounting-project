import { apiClient } from "./client";
import type { Bank, BankInput, BankBranch, BankBranchInput, BankAccount, BankAccountInput } from "@/lib/types";

export const bankApi = {
  list: () => apiClient.get<Bank[]>("/banks"),
  create: (data: BankInput) => apiClient.post<Bank>("/banks", data),
  update: (id: number, data: BankInput) => apiClient.put<Bank>(`/banks/${id}`, data),
  remove: (id: number) => apiClient.delete<void>(`/banks/${id}`),
};

export const bankBranchApi = {
  list: (bankId?: number) => apiClient.get<BankBranch[]>(`/bank-branches${bankId ? `?bankId=${bankId}` : ""}`),
  create: (data: BankBranchInput) => apiClient.post<BankBranch>("/bank-branches", data),
  update: (id: number, data: BankBranchInput) => apiClient.put<BankBranch>(`/bank-branches/${id}`, data),
  remove: (id: number) => apiClient.delete<void>(`/bank-branches/${id}`),
};

export const bankAccountApi = {
  list: (fundControlId?: number) =>
    apiClient.get<BankAccount[]>(`/bank-accounts${fundControlId ? `?fundControlId=${fundControlId}` : ""}`),
  create: (data: BankAccountInput) => apiClient.post<BankAccount>("/bank-accounts", data),
  update: (id: number, data: BankAccountInput) => apiClient.put<BankAccount>(`/bank-accounts/${id}`, data),
  remove: (id: number) => apiClient.delete<void>(`/bank-accounts/${id}`),
};
