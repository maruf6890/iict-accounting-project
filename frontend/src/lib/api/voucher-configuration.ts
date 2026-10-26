import { apiClient } from "./client";
import type { VoucherConfiguration, VoucherConfigurationInput } from "@/lib/types";

export const voucherConfigurationApi = {
  list: () => apiClient.get<VoucherConfiguration[]>("/voucher-configuration"),
  create: (data: VoucherConfigurationInput) => apiClient.post<VoucherConfiguration>("/voucher-configuration", data),
  update: (id: number, data: VoucherConfigurationInput) =>
    apiClient.put<VoucherConfiguration>(`/voucher-configuration/${id}`, data),
  remove: (id: number) => apiClient.delete<void>(`/voucher-configuration/${id}`),

};
