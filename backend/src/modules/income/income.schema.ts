import { z } from "zod";
import { registry } from "@/openapi/registry";

export const PERIOD_KEY_VALUES = ["approved", "actual", "revised", "proposed"] as const;
export const periodKeySchema = z.enum(PERIOD_KEY_VALUES);

// --- Groups ---------------------------------------------------------------

export const createIncomeGroupBodySchema = registry.register(
  "CreateIncomeGroupRequest",
  z.object({
    budgetId: z.string().uuid(),
    name: z.string().trim().min(1).max(200),
    nameBn: z.string().trim().min(1).max(200).optional(),
    sortOrder: z.number().int().min(0).default(0),
  }),
);
export type CreateIncomeGroupBody = z.infer<typeof createIncomeGroupBodySchema>;

export const listIncomeGroupsQuerySchema = z.object({
  budgetId: z.string().uuid(),
});
export type ListIncomeGroupsQuery = z.infer<typeof listIncomeGroupsQuerySchema>;

export const updateIncomeGroupBodySchema = registry.register(
  "UpdateIncomeGroupRequest",
  z.object({
    name: z.string().trim().min(1).max(200).optional(),
    nameBn: z.string().trim().min(1).max(200).nullable().optional(),
    sortOrder: z.number().int().min(0).optional(),
  }),
);
export type UpdateIncomeGroupBody = z.infer<typeof updateIncomeGroupBodySchema>;

export const incomeGroupResponseSchema = registry.register(
  "IncomeGroupResponse",
  z.object({
    id: z.string().uuid(),
    budgetId: z.string().uuid(),
    name: z.string(),
    nameBn: z.string().nullable(),
    sortOrder: z.number(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
);

export const incomeGroupListResponseSchema = registry.register(
  "IncomeGroupListResponse",
  z.object({ success: z.literal(true), data: z.array(incomeGroupResponseSchema) }),
);
export const incomeGroupDetailResponseSchema = registry.register(
  "IncomeGroupDetailResponse",
  z.object({ success: z.literal(true), data: incomeGroupResponseSchema }),
);

// --- Categories -------------------------------------------------------------

export const createIncomeCategoryBodySchema = registry.register(
  "CreateIncomeCategoryRequest",
  z.object({
    groupId: z.string().uuid(),
    code: z.string().trim().min(1).max(50).optional(),
    name: z.string().trim().min(1).max(200),
    nameBn: z.string().trim().min(1).max(200).optional(),
    showUniversityPayable: z.boolean().default(true),
    sortOrder: z.number().int().min(0).default(0),
  }),
);
export type CreateIncomeCategoryBody = z.infer<typeof createIncomeCategoryBodySchema>;

export const listIncomeCategoriesQuerySchema = z.object({
  groupId: z.string().uuid(),
});
export type ListIncomeCategoriesQuery = z.infer<typeof listIncomeCategoriesQuerySchema>;

export const updateIncomeCategoryBodySchema = registry.register(
  "UpdateIncomeCategoryRequest",
  z.object({
    code: z.string().trim().min(1).max(50).nullable().optional(),
    name: z.string().trim().min(1).max(200).optional(),
    nameBn: z.string().trim().min(1).max(200).nullable().optional(),
    showUniversityPayable: z.boolean().optional(),
    sortOrder: z.number().int().min(0).optional(),
  }),
);
export type UpdateIncomeCategoryBody = z.infer<typeof updateIncomeCategoryBodySchema>;

export const incomeCategoryResponseSchema = registry.register(
  "IncomeCategoryResponse",
  z.object({
    id: z.string().uuid(),
    groupId: z.string().uuid(),
    code: z.string().nullable(),
    name: z.string(),
    nameBn: z.string().nullable(),
    showUniversityPayable: z.boolean(),
    sortOrder: z.number(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
);

export const incomeCategoryListResponseSchema = registry.register(
  "IncomeCategoryListResponse",
  z.object({ success: z.literal(true), data: z.array(incomeCategoryResponseSchema) }),
);
export const incomeCategoryDetailResponseSchema = registry.register(
  "IncomeCategoryDetailResponse",
  z.object({ success: z.literal(true), data: incomeCategoryResponseSchema }),
);

// --- Line items ---------------------------------------------------------

export const createIncomeLineItemBodySchema = registry.register(
  "CreateIncomeLineItemRequest",
  z.object({
    categoryId: z.string().uuid(),
    name: z.string().trim().min(1).max(200),
    nameBn: z.string().trim().min(1).max(200).optional(),
    accountHeadId: z.string().uuid().nullable().optional(),
    sortOrder: z.number().int().min(0).default(0),
  }),
);
export type CreateIncomeLineItemBody = z.infer<typeof createIncomeLineItemBodySchema>;

export const listIncomeLineItemsQuerySchema = z.object({
  categoryId: z.string().uuid(),
});
export type ListIncomeLineItemsQuery = z.infer<typeof listIncomeLineItemsQuerySchema>;

export const updateIncomeLineItemBodySchema = registry.register(
  "UpdateIncomeLineItemRequest",
  z.object({
    name: z.string().trim().min(1).max(200).optional(),
    nameBn: z.string().trim().min(1).max(200).nullable().optional(),
    accountHeadId: z.string().uuid().nullable().optional(),
    sortOrder: z.number().int().min(0).optional(),
  }),
);
export type UpdateIncomeLineItemBody = z.infer<typeof updateIncomeLineItemBodySchema>;

export const incomeLineItemResponseSchema = registry.register(
  "IncomeLineItemResponse",
  z.object({
    id: z.string().uuid(),
    categoryId: z.string().uuid(),
    accountHeadId: z.string().uuid().nullable(),
    name: z.string(),
    nameBn: z.string().nullable(),
    sortOrder: z.number(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
);

export const incomeLineItemListResponseSchema = registry.register(
  "IncomeLineItemListResponse",
  z.object({ success: z.literal(true), data: z.array(incomeLineItemResponseSchema) }),
);
export const incomeLineItemDetailResponseSchema = registry.register(
  "IncomeLineItemDetailResponse",
  z.object({ success: z.literal(true), data: incomeLineItemResponseSchema }),
);

// --- Periods (approved/actual/revised/proposed figures per line item) ----

export const upsertIncomeLineItemPeriodBodySchema = registry.register(
  "UpsertIncomeLineItemPeriodRequest",
  z.object({
    periodKey: periodKeySchema,
    batchLabel: z.string().trim().max(200).nullable().optional(),
    count: z.number().int().nullable().optional(),
    rate: z.number().nullable().optional(),
    amount: z.number(),
    allocatedAmount: z.number().nullable().optional(),
    universityPayablePercent: z.number().min(0).max(100).nullable().optional(),
  }),
);
export type UpsertIncomeLineItemPeriodBody = z.infer<typeof upsertIncomeLineItemPeriodBodySchema>;

export const incomeLineItemPeriodResponseSchema = registry.register(
  "IncomeLineItemPeriodResponse",
  z.object({
    id: z.string().uuid(),
    lineItemId: z.string().uuid(),
    periodKey: periodKeySchema,
    batchLabel: z.string().nullable(),
    count: z.number().nullable(),
    rate: z.number().nullable(),
    amount: z.number(),
    allocatedAmount: z.number().nullable(),
    universityPayablePercent: z.number().nullable(),
  }),
);

export const incomeLineItemPeriodListResponseSchema = registry.register(
  "IncomeLineItemPeriodListResponse",
  z.object({ success: z.literal(true), data: z.array(incomeLineItemPeriodResponseSchema) }),
);
export const incomeLineItemPeriodDetailResponseSchema = registry.register(
  "IncomeLineItemPeriodDetailResponse",
  z.object({ success: z.literal(true), data: incomeLineItemPeriodResponseSchema }),
);
