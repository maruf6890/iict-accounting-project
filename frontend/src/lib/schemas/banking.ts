import { z } from "zod";

export const bankSchema = z.object({
  bankName: z.string().min(1, "Bank name is required").max(150),
  bankCode: z.string().min(1, "Bank code is required").max(20),
});
export type BankFormValues = z.infer<typeof bankSchema>;

export const bankBranchSchema = z.object({
  bankId: z.number({ required_error: "Bank is required" }).int(),
  branchName: z.string().min(1, "Branch name is required").max(150),
  address: z.string().max(255).optional(),
  contact: z.string().max(100).optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
});
export type BankBranchFormValues = z.infer<typeof bankBranchSchema>;

export const bankAccountSchema = z.object({
  branchId: z.number({ required_error: "Branch is required" }).int(),
  fundControlId: z.number({ required_error: "Fund control is required" }).int(),
  chartOfAccountId: z.number({ required_error: "Chart of account is required" }).int(),
  accountName: z.string().min(1, "Account name is required").max(150),
  accountNumber: z.string().min(1, "Account number is required").max(60),
  accountDescription: z.string().max(255).optional(),
});
export type BankAccountFormValues = z.infer<typeof bankAccountSchema>;
