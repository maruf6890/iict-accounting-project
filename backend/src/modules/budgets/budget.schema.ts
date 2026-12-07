import { z } from "zod";
import { registry } from "@/openapi/registry";

export const BUDGET_STATUS_VALUES = [
  "DRAFT",
  "SUBMITTED",
  "APPROVED",
  "REJECTED",
  "ARCHIVED",
] as const;
export const budgetStatusSchema = z.enum(BUDGET_STATUS_VALUES);

export const createBudgetBodySchema = registry.register(
  "CreateBudgetRequest",
  z.object({
    title: z.string().trim().min(1).max(300).openapi({ example: "IICT Annual Budget" }),
    titleBn: z.string().trim().min(1).max(300).optional(),
    financialYear: z.string().trim().min(1).max(20).openapi({ example: "2026-2027" }),
    details: z.record(z.unknown()).default({}),
  }),
);
export type CreateBudgetBody = z.infer<typeof createBudgetBodySchema>;

export const duplicateBudgetBodySchema = registry.register(
  "DuplicateBudgetRequest",
  z.object({
    title: z.string().trim().min(1).max(300).optional().openapi({
      description: 'Defaults to the original title followed by "(Copy)"',
    }),
    titleBn: z.string().trim().min(1).max(300).optional(),
    financialYear: z.string().trim().min(1).max(20).optional().openapi({
      description: "Defaults to the original's financial year",
    }),
  }),
);
export type DuplicateBudgetBody = z.infer<typeof duplicateBudgetBodySchema>;

export const updateBudgetBodySchema = registry.register(
  "UpdateBudgetRequest",
  z.object({
    title: z.string().trim().min(1).max(300).optional(),
    titleBn: z.string().trim().min(1).max(300).nullable().optional(),
    financialYear: z.string().trim().min(1).max(20).optional(),
    details: z.record(z.unknown()).optional(),
    actualAsOf: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the YYYY-MM-DD format")
      .nullable()
      .optional()
      .openapi({ description: "Date the actual column is up to; null removes it. Merged into details." }),
  }),
);
export type UpdateBudgetBody = z.infer<typeof updateBudgetBodySchema>;

export const rejectBudgetBodySchema = registry.register(
  "RejectBudgetRequest",
  z.object({
    reason: z.string().trim().min(1).max(2000).optional(),
  }),
);
export type RejectBudgetBody = z.infer<typeof rejectBudgetBodySchema>;

export const listBudgetsQuerySchema = z.object({
  status: budgetStatusSchema.optional(),
  financialYear: z.string().trim().min(1).max(20).optional(),
  search: z.string().trim().min(1).max(200).optional(),
  includeDeleted: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type ListBudgetsQuery = z.infer<typeof listBudgetsQuerySchema>;

export const budgetResponseSchema = registry.register(
  "BudgetResponse",
  z.object({
    id: z.string().uuid(),
    title: z.string(),
    titleBn: z.string().nullable(),
    financialYear: z.string(),
    status: budgetStatusSchema,
    details: z.record(z.unknown()),
    createdAt: z.string(),
    updatedAt: z.string(),
    deletedAt: z.string().nullable(),
    createdBy: z.string().uuid(),
    createdByName: z.string().nullable().openapi({ description: "Who created it; filled in on the list and detail only" }),
    createdByTitle: z.string().nullable().openapi({ description: "The creator's job title" }),
    updatedBy: z.string().uuid(),
    deletedBy: z.string().uuid().nullable(),
    approvedAt: z.string().nullable(),
    approvedBy: z.string().uuid().nullable(),
  }),
);

export const budgetListResponseSchema = registry.register(
  "BudgetListResponse",
  z.object({
    success: z.literal(true),
    data: z.array(budgetResponseSchema),
    meta: z.object({
      page: z.number(),
      pageSize: z.number(),
      total: z.number(),
      totalPages: z.number(),
    }),
  }),
);

export const budgetDetailResponseSchema = registry.register(
  "BudgetDetailResponse",
  z.object({
    success: z.literal(true),
    data: budgetResponseSchema,
  }),
);

/** Budget totals rolled up from its income/expense line item periods. */
export const budgetSummaryResponseSchema = registry.register(
  "BudgetSummaryResponse",
  z.object({
    success: z.literal(true),
    data: z.object({
      budgetId: z.string().uuid(),
      income: z.record(z.string(), z.number()),
      expense: z.record(z.string(), z.number()),
      netByPeriod: z.record(z.string(), z.number()),
    }),
  }),
);
