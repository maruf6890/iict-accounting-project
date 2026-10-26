import { z } from "zod";
import { registry } from "@/openapi/registry";

const booleanQuery = z
  .enum(["true", "false"])
  .optional()
  .transform((v) => (v === undefined ? undefined : v === "true"));

const optionalText = (max: number) => z.string().trim().max(max).nullable().optional();

export const idParamSchema = z.object({ id: z.coerce.number().int().positive() });

// --- Banks ---

export const createBankBodySchema = registry.register(
  "CreateBankRequest",
  z.object({
    code: z.string().trim().min(1).max(20).openapi({ example: "1005" }),
    name: z.string().trim().min(1).max(150).openapi({ example: "Sonali Bank" }),
    isActive: z.boolean().default(true),
  }),
);
export type CreateBankBody = z.infer<typeof createBankBodySchema>;

export const updateBankBodySchema = registry.register(
  "UpdateBankRequest",
  createBankBodySchema.partial(),
);
export type UpdateBankBody = z.infer<typeof updateBankBodySchema>;

export const bankResponseSchema = registry.register(
  "Bank",
  z.object({
    id: z.number(),
    code: z.string(),
    name: z.string(),
    isActive: z.boolean(),
    branchCount: z.number(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
);

// --- Branches ---

export const createBranchBodySchema = registry.register(
  "CreateBankBranchRequest",
  z.object({
    bankId: z.number().int().positive(),
    name: z.string().trim().min(1).max(150).openapi({ example: "SUST" }),
    address: optionalText(255),
    contact: optionalText(100),
    email: z.string().trim().email().max(150).nullable().optional().or(z.literal("")),
    isActive: z.boolean().default(true),
  }),
);
export type CreateBranchBody = z.infer<typeof createBranchBodySchema>;

export const updateBranchBodySchema = registry.register(
  "UpdateBankBranchRequest",
  createBranchBodySchema.omit({ bankId: true }).partial(),
);
export type UpdateBranchBody = z.infer<typeof updateBranchBodySchema>;

export const listBranchesQuerySchema = z.object({
  bankId: z.coerce.number().int().positive().optional(),
});

export const branchResponseSchema = registry.register(
  "BankBranch",
  z.object({
    id: z.number(),
    bankId: z.number(),
    name: z.string(),
    address: z.string().nullable(),
    contact: z.string().nullable(),
    email: z.string().nullable(),
    isActive: z.boolean(),
    accountCount: z.number(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
);

// --- Bank accounts ---

export const createBankAccountBodySchema = registry.register(
  "CreateBankAccountRequest",
  z.object({
    branchId: z.number().int().positive(),
    fundId: z.number().int().positive().openapi({ description: "Fund that owns this bank account" }),
    accountHeadId: z
      .string()
      .uuid()
      .openapi({ description: "Account head (not a group) in the same fund that this account posts to" }),
    accountName: z.string().trim().min(1).max(150),
    accountNumber: z.string().trim().min(1).max(60),
    description: optionalText(255),
    isActive: z.boolean().default(true),
  }),
);
export type CreateBankAccountBody = z.infer<typeof createBankAccountBodySchema>;

export const updateBankAccountBodySchema = registry.register(
  "UpdateBankAccountRequest",
  createBankAccountBodySchema.partial(),
);
export type UpdateBankAccountBody = z.infer<typeof updateBankAccountBodySchema>;

export const listBankAccountsQuerySchema = z.object({
  branchId: z.coerce.number().int().positive().optional(),
  bankId: z.coerce.number().int().positive().optional(),
  fundId: z.coerce.number().int().positive().optional(),
  fundCode: z.string().trim().min(1).max(50).optional(),
  isActive: booleanQuery,
});
export type ListBankAccountsQuery = z.infer<typeof listBankAccountsQuerySchema>;

const refSchema = z.object({ id: z.union([z.number(), z.string()]), code: z.string().nullable(), name: z.string() });

export const bankAccountResponseSchema = registry.register(
  "BankAccount",
  z.object({
    id: z.number(),
    branchId: z.number(),
    branch: z.object({ id: z.number(), name: z.string() }),
    bank: refSchema,
    fundId: z.number(),
    fund: refSchema,
    accountHeadId: z.string().uuid(),
    accountHead: refSchema,
    accountName: z.string(),
    accountNumber: z.string(),
    description: z.string().nullable(),
    isActive: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
);

export const listOf = (name: string, item: z.ZodTypeAny) =>
  registry.register(name, z.object({ success: z.literal(true), data: z.array(item) }));
export const detailOf = (name: string, item: z.ZodTypeAny) =>
  registry.register(name, z.object({ success: z.literal(true), data: item }));
