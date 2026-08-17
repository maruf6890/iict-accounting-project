import { z } from "zod";

export const voucherPostingFilterSchema = z
  .object({
    fundControlIds: z.array(z.number().int()).min(1, "Select at least one fund control"),
    transactionType: z.enum(["PAYMENT", "RECEIVE", "ADJUSTMENT", "TRANSFER"]).optional(),
    voucherDateFrom: z.string().min(1, "From date is required"),
    voucherDateTo: z.string().min(1, "To date is required"),
    entryMode: z.enum(["Auto", "Manual", "All"]),
  })
  .refine((data) => new Date(data.voucherDateFrom) <= new Date(data.voucherDateTo), {
    message: "From date must be before To date",
    path: ["voucherDateTo"],
  });
export type VoucherPostingFilterFormValues = z.infer<typeof voucherPostingFilterSchema>;

export const voucherPostingActionSchema = z.object({
  voucherIds: z.array(z.number().int()).min(1, "Select at least one voucher to post/unpost"),
  action: z.enum(["POST", "UNPOST"]),
});
export type VoucherPostingActionFormValues = z.infer<typeof voucherPostingActionSchema>;