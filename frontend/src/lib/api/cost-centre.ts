import { apiClient } from "./client";
import type { CostCentre, CostCentreInput } from "@/lib/types";

export const costCentreApi = {
  list: () => apiClient.get<CostCentre[]>("/cost-centres"),
  get: (id: number) => apiClient.get<CostCentre>(`/cost-centres/${id}`),
  create: (data: CostCentreInput) => apiClient.post<CostCentre>("/cost-centres", data),
  update: (id: number, data: CostCentreInput) => apiClient.put<CostCentre>(`/cost-centres/${id}`, data),
  remove: (id: number) => apiClient.delete<void>(`/cost-centres/${id}`),
};
