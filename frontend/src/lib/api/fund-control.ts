import { apiClient } from "./client";
import type { FundControl, FundControlInput } from "@/lib/types";

export const fundControlApi = {
  list: () => apiClient.get<FundControl[]>("/fund-control"),
  get: (id: number) => apiClient.get<FundControl>(`/fund-control/${id}`),
  create: (data: FundControlInput) => apiClient.post<FundControl>("/fund-control", data),
  update: (id: number, data: FundControlInput) => apiClient.put<FundControl>(`/fund-control/${id}`, data),
  remove: (id: number) => apiClient.delete<void>(`/fund-control/${id}`),
};
