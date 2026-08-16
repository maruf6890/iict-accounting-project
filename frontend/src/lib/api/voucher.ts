import { apiClient } from "./client";
import type { Voucher, VoucherInput } from "@/lib/types";

export const voucherApi = {
  list: (params?: { fundControlId?: number; transactionType?: string }) => {
    const qs = new URLSearchParams();
    if (params?.fundControlId) qs.set("fundControlId", String(params.fundControlId));
    if (params?.transactionType) qs.set("transactionType", params.transactionType);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiClient.get<Voucher[]>(`/vouchers${suffix}`);
  },
  get: (id: number) => apiClient.get<Voucher>(`/vouchers/${id}`),
  create: (data: VoucherInput) => apiClient.post<Voucher>("/vouchers", data),
  update: (id: number, data: VoucherInput) => apiClient.put<Voucher>(`/vouchers/${id}`, data),
  remove: (id: number) => apiClient.delete<void>(`/vouchers/${id}`),
};
