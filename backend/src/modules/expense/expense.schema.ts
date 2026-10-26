import { z } from "zod";
import { registry } from "@/openapi/registry";
import { periodKeySchema } from "@/modules/income/income.schema";

export { periodKeySchema };

export const FUNDING_SOURCE_VALUES = ["Own Fund", "Central Revenue Fund"] as const;
export const fundingSourceSchema = z.enum(FUNDING_SOURCE_VALUES);

// --- Groups ---------------------------------------------------------------

export const createExpenseGroupBodySchema = registry.register(
  "CreateExpenseGroupRequest",
  z.object({
    budgetId: z.string().uuid(),
    code: z.string().trim().min(1).max(50).optional(),
    name: z.string().trim().min(1).max(200),
    nameBn: z.string().trim().min(1).max(200).optional(),
    sortOrder: z.number().int().min(0).default(0),
  }),
);
export type CreateExpenseGroupBody = z.infer<typeof createExpenseGroupBodySchema>;

export const updateExpenseGroupBodySchema = registry.register(
  "UpdateExpenseGroupRequest",
  z.object({
    code: z.string().trim().min(1).max(50).nullable().optional(),
    name: z.string().trim().min(1).max(200).optional(),
    nameBn: z.string().trim().min(1).max(200).nullable().optional(),
    sortOrder: z.number().int().min(0).optional(),
  }),
);
export type UpdateExpenseGroupBody = z.infer<typeof updateExpenseGroupBodySchema>;

export const listExpenseGroupsQuerySchema = z.object({ budgetId: z.string().uuid() });
export type ListExpenseGroupsQuery = z.infer<typeof listExpenseGroupsQuerySchema>;

export const expenseGroupResponseSchema = registry.register(
  "ExpenseGroupResponse",
  z.object({
    id: z.string().uuid(),
    budgetId: z.string().uuid(),
    code: z.string().nullable(),
    name: z.string(),
    nameBn: z.string().nullable(),
    sortOrder: z.number(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
);
export const expenseGroupListResponseSchema = registry.register(
  "ExpenseGroupListResponse",
  z.object({ success: z.literal(true), data: z.array(expenseGroupResponseSchema) }),
);
export const expenseGroupDetailResponseSchema = registry.register(
  "ExpenseGroupDetailResponse",
  z.object({ success: z.literal(true), data: expenseGroupResponseSchema }),
);

// --- Categories -------------------------------------------------------------

export const createExpenseCategoryBodySchema = registry.register(
  "CreateExpenseCategoryRequest",
  z.object({
    groupId: z.string().uuid(),
    code: z.string().trim().min(1).max(50).optional(),
    name: z.string().trim().min(1).max(200),
    nameBn: z.string().trim().min(1).max(200).optional(),
    sortOrder: z.number().int().min(0).default(0),
  }),
);
export type CreateExpenseCategoryBody = z.infer<typeof createExpenseCategoryBodySchema>;

export const updateExpenseCategoryBodySchema = registry.register(
  "UpdateExpenseCategoryRequest",
  z.object({
    code: z.string().trim().min(1).max(50).nullable().optional(),
    name: z.string().trim().min(1).max(200).optional(),
    nameBn: z.string().trim().min(1).max(200).nullable().optional(),
    sortOrder: z.number().int().min(0).optional(),
  }),
);
export type UpdateExpenseCategoryBody = z.infer<typeof updateExpenseCategoryBodySchema>;

export const listExpenseCategoriesQuerySchema = z.object({ groupId: z.string().uuid() });
export type ListExpenseCategoriesQuery = z.infer<typeof listExpenseCategoriesQuerySchema>;

export const expenseCategoryResponseSchema = registry.register(
  "ExpenseCategoryResponse",
  z.object({
    id: z.string().uuid(),
    groupId: z.string().uuid(),
    code: z.string().nullable(),
    name: z.string(),
    nameBn: z.string().nullable(),
    sortOrder: z.number(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
);
export const expenseCategoryListResponseSchema = registry.register(
  "ExpenseCategoryListResponse",
  z.object({ success: z.literal(true), data: z.array(expenseCategoryResponseSchema) }),
);
export const expenseCategoryDetailResponseSchema = registry.register(
  "ExpenseCategoryDetailResponse",
  z.object({ success: z.literal(true), data: expenseCategoryResponseSchema }),
);

// --- Line items -------------------------------------------------------------

export const createExpenseLineItemBodySchema = registry.register(
  "CreateExpenseLineItemRequest",
  z.object({
    categoryId: z.string().uuid(),
    name: z.string().trim().min(1).max(200),
    nameBn: z.string().trim().min(1).max(200).optional(),
    accountHeadId: z.string().uuid().nullable().optional(),
    fundingSource: fundingSourceSchema.default("Own Fund"),
    sortOrder: z.number().int().min(0).default(0),
  }),
);
export type CreateExpenseLineItemBody = z.infer<typeof createExpenseLineItemBodySchema>;

export const updateExpenseLineItemBodySchema = registry.register(
  "UpdateExpenseLineItemRequest",
  z.object({
    name: z.string().trim().min(1).max(200).optional(),
    nameBn: z.string().trim().min(1).max(200).nullable().optional(),
    accountHeadId: z.string().uuid().nullable().optional(),
    fundingSource: fundingSourceSchema.optional(),
    sortOrder: z.number().int().min(0).optional(),
  }),
);
export type UpdateExpenseLineItemBody = z.infer<typeof updateExpenseLineItemBodySchema>;

export const listExpenseLineItemsQuerySchema = z.object({ categoryId: z.string().uuid() });
export type ListExpenseLineItemsQuery = z.infer<typeof listExpenseLineItemsQuerySchema>;

export const expenseLineItemResponseSchema = registry.register(
  "ExpenseLineItemResponse",
  z.object({
    id: z.string().uuid(),
    categoryId: z.string().uuid(),
    accountHeadId: z.string().uuid().nullable(),
    name: z.string(),
    nameBn: z.string().nullable(),
    fundingSource: fundingSourceSchema,
    sortOrder: z.number(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
);
export const expenseLineItemListResponseSchema = registry.register(
  "ExpenseLineItemListResponse",
  z.object({ success: z.literal(true), data: z.array(expenseLineItemResponseSchema) }),
);
export const expenseLineItemDetailResponseSchema = registry.register(
  "ExpenseLineItemDetailResponse",
  z.object({ success: z.literal(true), data: expenseLineItemResponseSchema }),
);

// --- Periods ------------------------------------------------------------

export const upsertExpenseLineItemPeriodBodySchema = registry.register(
  "UpsertExpenseLineItemPeriodRequest",
  z.object({
    periodKey: periodKeySchema,
    batchLabel: z.string().trim().max(200).nullable().optional(),
    quantity: z.number().nullable().optional(),
    unitLabel: z.string().trim().max(50).nullable().optional(),
    rate: z.number().nullable().optional(),
    amount: z.number(),
    allocatedAmount: z.number().nullable().optional(),
  }),
);
export type UpsertExpenseLineItemPeriodBody = z.infer<typeof upsertExpenseLineItemPeriodBodySchema>;

export const expenseLineItemPeriodResponseSchema = registry.register(
  "ExpenseLineItemPeriodResponse",
  z.object({
    id: z.string().uuid(),
    lineItemId: z.string().uuid(),
    periodKey: periodKeySchema,
    batchLabel: z.string().nullable(),
    quantity: z.number().nullable(),
    unitLabel: z.string().nullable(),
    rate: z.number().nullable(),
    amount: z.number(),
    allocatedAmount: z.number().nullable(),
  }),
);
export const expenseLineItemPeriodListResponseSchema = registry.register(
  "ExpenseLineItemPeriodListResponse",
  z.object({ success: z.literal(true), data: z.array(expenseLineItemPeriodResponseSchema) }),
);
export const expenseLineItemPeriodDetailResponseSchema = registry.register(
  "ExpenseLineItemPeriodDetailResponse",
  z.object({ success: z.literal(true), data: expenseLineItemPeriodResponseSchema }),
);
