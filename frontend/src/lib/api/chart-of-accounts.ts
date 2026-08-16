import { apiClient } from "./client";
import type { ChartOfAccount, ChartOfAccountInput } from "@/lib/types";

export const chartOfAccountsApi = {
  list: (fundControlId?: number) =>
    apiClient.get<ChartOfAccount[]>(`/chart-of-accounts${fundControlId ? `?fundControlId=${fundControlId}` : ""}`),
  get: (id: number) => apiClient.get<ChartOfAccount>(`/chart-of-accounts/${id}`),
  create: (data: ChartOfAccountInput) => apiClient.post<ChartOfAccount>("/chart-of-accounts", data),
  update: (id: number, data: ChartOfAccountInput) => apiClient.put<ChartOfAccount>(`/chart-of-accounts/${id}`, data),
  remove: (id: number) => apiClient.delete<void>(`/chart-of-accounts/${id}`),
};
