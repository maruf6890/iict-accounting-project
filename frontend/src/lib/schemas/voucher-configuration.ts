import { z } from "zod";

export const voucherConfigurationSchema = z.object({
  fundControlId: z.number({ required_error: "Fund control is required" }).int(),
  periodId: z.number({ required_error: "Financial year is required" }).int(),
  transactionType: z.enum(["PAYMENT", "RECEIVE", "ADJUSTMENT", "TRANSFER"]),
  voucherType: z.enum(["Debit", "Credit", "Journal", "Transfer"]),
  startingNo: z.number().int().min(1).default(1),
  numberLength: z.number().int().min(1).max(10).default(5),
  prefix: z.string().max(20).optional(),
  suffix: z.string().max(20).optional(),
  separator: z.string().max(5).default("#"),
  autoNumbering: z.boolean().default(true),
  newNoEveryYear: z.boolean().default(true),
  commonDescription: z.boolean().default(true),
  eachAmountDescription: z.boolean().default(true),
  preparedByInfo: z.boolean().default(true),
  useFinancialYearSuffix: z.boolean().default(true),
});

export type VoucherConfigurationFormValues = z.infer<typeof voucherConfigurationSchema>;
