import { apiClient } from "./client";
import type { AccountingPeriod, AccountingPeriodInput } from "@/lib/types";

export const accountingPeriodApi = {
  list: () => apiClient.get<AccountingPeriod[]>("/accounting-periods"),
  get: (id: number) => apiClient.get<AccountingPeriod>(`/accounting-periods/${id}`),
  create: (data: AccountingPeriodInput) => apiClient.post<AccountingPeriod>("/accounting-periods", data),
  update: (id: number, data: AccountingPeriodInput) => apiClient.put<AccountingPeriod>(`/accounting-periods/${id}`, data),
  remove: (id: number) => apiClient.delete<void>(`/accounting-periods/${id}`),
};
