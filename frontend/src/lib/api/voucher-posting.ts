import { voucherApi } from "./voucher";
import { fundControlApi } from "./fund-control";
import { voucherConfigurationApi } from "./voucher-configuration";
// import type { VoucherPosting, VoucherPostingFilter } from "@/lib/types";
import type { VoucherPosting, VoucherPostingFilter } from "@/lib/types/voucher-posting";

export const voucherPostingApi = {
  list: async (filter: Partial<VoucherPostingFilter>): Promise<VoucherPosting[]> => {
    const [vouchers, fundControls, voucherConfigs] = await Promise.all([
      voucherApi.list(),
      fundControlApi.list(),
      voucherConfigurationApi.list(),
    ]);

    return vouchers
      .filter((v) => {
        if (filter.fundControlIds?.length && !filter.fundControlIds.includes(v.fundControlId)) return false;
        if (filter.transactionType && v.transactionType !== filter.transactionType) return false;
        if (filter.voucherDateFrom && v.voucherDate < filter.voucherDateFrom) return false;
        if (filter.voucherDateTo && v.voucherDate > filter.voucherDateTo) return false;
        if (typeof filter.isPosted === "boolean" && v.isPosted !== filter.isPosted) return false;

        const cfg = voucherConfigs.find((c) => c.voucherConfigId === v.voucherConfigId);
        const entryMode = cfg?.autoNumbering ? "Auto" : "Manual";
        if (filter.entryMode && filter.entryMode !== "All" && entryMode !== filter.entryMode) return false;

        return true;
      })
      .map((v) => {
        const fc = fundControls.find((f) => f.fundControlId === v.fundControlId);
        const cfg = voucherConfigs.find((c) => c.voucherConfigId === v.voucherConfigId);
        return {
          voucherId: v.voucherId,
          fundControlId: v.fundControlId,
          fundControlName: fc?.fundControlName ?? "—",
          transactionType: v.transactionType,
          voucherType: cfg?.voucherType ?? v.transactionType,
          voucherNo: v.voucherNo,
          voucherDate: v.voucherDate,
          postingDate: v.postingDate,
          description: v.description,
          payTo: v.payTo,
          transactionMode: v.transactionMode,
          entryMode: cfg?.autoNumbering ? "Auto" : "Manual",
          voucherAmount: v.totalAmount,
          isPosted: v.isPosted,
        } satisfies VoucherPosting;
      });
  },
  post: (voucherIds: number[]) =>
    Promise.all(voucherIds.map((id) => voucherApi.update(id, { isPosted: true } as never))),
  unpost: (voucherIds: number[]) =>
    Promise.all(voucherIds.map((id) => voucherApi.update(id, { isPosted: false } as never))),
};