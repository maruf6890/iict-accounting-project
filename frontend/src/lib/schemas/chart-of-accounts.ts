import { z } from "zod";

export const chartOfAccountSchema = z.object({
  fundControlId: z.number({ required_error: "Fund control is required" }).int(),
  parentAccountId: z.number().int().nullable().optional(),
  accountLevel: z.number().int().min(1).default(1),
  accountHead: z.string().min(1, "Account head is required").max(255),
  accountHeadBangla: z.string().max(255).optional(),
  accountCode: z.string().min(1, "Account code is required").max(30),
  ugcCode: z.string().max(30).optional(),
  accountGroup: z.enum(["Assets", "Liabilities", "Income", "Expense"]).optional(),
  coaMapping: z.string().max(255).optional(),
  isControlHead: z.boolean().default(false),
  openingBalance: z.number().default(0),
  remarks: z.string().max(500).optional(),
});

export type ChartOfAccountFormValues = z.infer<typeof chartOfAccountSchema>;
