import { z } from "zod";

export const voucherDetailSchema = z.object({
  lineNo: z.number().int().min(1),
  accountId: z.number({ required_error: "Account head is required" }).int(),
  debitAmount: z.number().min(0).default(0),
  creditAmount: z.number().min(0).default(0),
  description: z.string().max(500).optional(),
});

export const voucherSchema = z
  .object({
    fundControlId: z.number({ required_error: "Fund control is required" }).int(),
    periodId: z.number({ required_error: "Financial year is required" }).int(),
    voucherConfigId: z.number({ required_error: "Voucher configuration is required" }).int(),
    costCentreId: z.number().int().nullable().optional(),
    transactionType: z.enum(["PAYMENT", "RECEIVE", "ADJUSTMENT", "TRANSFER"]),
    voucherNo: z.string().min(1, "Voucher number is required").max(40),
    voucherDate: z.string().min(1, "Voucher date is required"),
    postingDate: z.string().min(1, "Posting date is required"),
    fileNo: z.string().max(60).optional(),
    pageNo: z.string().max(30).optional(),
    description: z.string().max(500).optional(),
    payTo: z.string().max(255).optional(),
    transactionMode: z.enum(["Bank", "Cash"]).default("Bank"),
    bankAccountId: z.number().int().nullable().optional(),
    chequeNo: z.string().max(60).optional(),
    isInstitute: z.boolean().default(false),
    totalAmount: z.number().min(0).default(0),
    amountInWords: z.string().max(255).optional(),
    isPosted: z.boolean().default(false),
    preparedByUserId: z.number().int().nullable().optional(),
    details: z.array(voucherDetailSchema).min(1, "At least one account line is required"),
  })
  .refine(
    (v) => {
      const debit = v.details.reduce((s, d) => s + (d.debitAmount || 0), 0);
      const credit = v.details.reduce((s, d) => s + (d.creditAmount || 0), 0);
      return Math.abs(debit - credit) < 0.01;
    },
    { message: "Total debit must equal total credit", path: ["details"] }
  );

export type VoucherFormValues = z.infer<typeof voucherSchema>;
