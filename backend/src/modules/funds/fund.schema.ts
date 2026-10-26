import { z } from "zod";
import { registry } from "@/openapi/registry";
import { accountHeadResponseSchema } from "@/modules/account-heads/account-head.schema";

const booleanQuery = z
  .enum(["true", "false"])
  .optional()
  .transform((v) => (v === undefined ? undefined : v === "true"));

export const createFundBodySchema = registry.register(
  "CreateFundRequest",
  z.object({
    code: z.string().trim().min(1).max(50).openapi({ example: "78754" }),
    nameEn: z.string().trim().min(1).max(200).openapi({ example: "Further Development of SUST" }),
    nameBn: z.string().trim().min(1).max(200).nullable().optional(),
    description: z.string().trim().max(1000).nullable().optional(),
    isActive: z.boolean().default(true),
  }),
);
export type CreateFundBody = z.infer<typeof createFundBodySchema>;

export const updateFundBodySchema = registry.register(
  "UpdateFundRequest",
  z.object({
    code: z.string().trim().min(1).max(50).optional(),
    nameEn: z.string().trim().min(1).max(200).optional(),
    nameBn: z.string().trim().min(1).max(200).nullable().optional(),
    description: z.string().trim().max(1000).nullable().optional(),
    isActive: z.boolean().optional(),
  }),
);
export type UpdateFundBody = z.infer<typeof updateFundBodySchema>;

export const listFundsQuerySchema = z.object({
  isActive: booleanQuery,
  search: z.string().trim().min(1).max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(50),
});
export type ListFundsQuery = z.infer<typeof listFundsQuerySchema>;

export const fundCodeParamSchema = z.object({
  code: z.string().trim().min(1).max(50),
});

export const fundHeadsQuerySchema = z.object({
  group: z.string().trim().min(1).max(50).optional().openapi({ description: "Only heads under this group code" }),
  isActive: booleanQuery,
  updatedSince: z.string().datetime({ offset: true }).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(500).default(100),
});
export type FundHeadsQuery = z.infer<typeof fundHeadsQuerySchema>;

export const fundResponseSchema = registry.register(
  "Fund",
  z.object({
    id: z.number(),
    code: z.string(),
    nameEn: z.string(),
    nameBn: z.string().nullable(),
    description: z.string().nullable(),
    isActive: z.boolean(),
    groupCount: z.number(),
    headCount: z.number(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
);

const paginationMeta = z.object({
  page: z.number(),
  pageSize: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export const fundListResponseSchema = registry.register(
  "FundListResponse",
  z.object({ success: z.literal(true), data: z.array(fundResponseSchema), meta: paginationMeta }),
);

export const fundDetailResponseSchema = registry.register(
  "FundDetailResponse",
  z.object({ success: z.literal(true), data: fundResponseSchema }),
);

export const fundAccountHeadListResponseSchema = registry.register(
  "FundAccountHeadListResponse",
  z.object({ success: z.literal(true), data: z.array(accountHeadResponseSchema), meta: paginationMeta }),
);
