import { z } from "zod";
import { registry } from "@/openapi/registry";

export const ACCOUNT_TYPE_VALUES = ["income", "expense", "asset", "liability"] as const;
export const accountTypeCodeSchema = z.enum(ACCOUNT_TYPE_VALUES);

/** Default column headings for the head's detailed budget page, keyed by field (count, rate, ...). */
const detailLabelsSchema = z
  .record(z.string().trim().max(120))
  .nullable()
  .openapi({ description: "Default column headings; null clears them" });

export const createAccountHeadBodySchema = registry.register(
  "CreateAccountHeadRequest",
  z.object({
    fundId: z.number().int().positive().openapi({ description: "Fund the group/head belongs to. Cannot be changed later." }),
    code: z.string().trim().min(1).max(50).nullable().optional(),
    nameEn: z.string().trim().min(1).max(200),
    nameBn: z.string().trim().min(1).max(200).nullable().optional(),
    accountType: accountTypeCodeSchema,
    parentId: z.string().uuid().nullable().optional(),
    isGroup: z.boolean().default(false).openapi({ description: "Groups hold other groups/heads; heads are the postable leaves." }),
    sortOrder: z.number().int().min(0).default(0),
    isActive: z.boolean().default(true),
  }),
);
export type CreateAccountHeadBody = z.infer<typeof createAccountHeadBodySchema>;

export const updateAccountHeadBodySchema = registry.register(
  "UpdateAccountHeadRequest",
  z.object({
    code: z.string().trim().min(1).max(50).nullable().optional(),
    nameEn: z.string().trim().min(1).max(200).optional(),
    nameBn: z.string().trim().min(1).max(200).nullable().optional(),
    accountType: accountTypeCodeSchema.optional(),
    parentId: z.string().uuid().nullable().optional(),
    isGroup: z.boolean().optional(),
    sortOrder: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
    detailLabels: detailLabelsSchema.optional(),
  }),
);
export type UpdateAccountHeadBody = z.infer<typeof updateAccountHeadBodySchema>;

const booleanQuery = z
  .enum(["true", "false"])
  .optional()
  .transform((v) => (v === undefined ? undefined : v === "true"));

export const listAccountHeadsQuerySchema = z.object({
  fundId: z.coerce.number().int().positive().optional(),
  fundCode: z.string().trim().min(1).max(50).optional(),
  accountType: accountTypeCodeSchema.optional(),
  isGroup: booleanQuery,
  updatedSince: z
    .string()
    .datetime({ offset: true })
    .optional()
    .openapi({ description: "Only rows changed after this time, for syncing external systems" }),
  parentId: z
    .union([z.string().uuid(), z.literal("null")])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "null" ? null : v)),
  search: z.string().trim().min(1).max(200).optional(),
  isActive: booleanQuery,
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(500).default(50),
});
export type ListAccountHeadsQuery = z.infer<typeof listAccountHeadsQuerySchema>;

const refSchema = z.object({ id: z.union([z.string(), z.number()]), code: z.string().nullable(), nameEn: z.string() });

export const accountHeadResponseSchema = registry.register(
  "AccountHeadResponse",
  z.object({
    id: z.string().uuid(),
    fundId: z.number(),
    fund: refSchema,
    code: z.string().nullable(),
    nameEn: z.string(),
    nameBn: z.string().nullable(),
    accountType: accountTypeCodeSchema,
    isGroup: z.boolean(),
    parentId: z.string().uuid().nullable(),
    group: refSchema.nullable().openapi({ description: "The group this row sits under (null for top-level groups)" }),
    isActive: z.boolean(),
    sortOrder: z.number(),
    detailLabels: z.record(z.string()).nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
);

export const accountHeadListResponseSchema = registry.register(
  "AccountHeadListResponse",
  z.object({
    success: z.literal(true),
    data: z.array(accountHeadResponseSchema),
    meta: z.object({
      page: z.number(),
      pageSize: z.number(),
      total: z.number(),
      totalPages: z.number(),
    }),
  }),
);

export const accountHeadDetailResponseSchema = registry.register(
  "AccountHeadDetailResponse",
  z.object({
    success: z.literal(true),
    data: accountHeadResponseSchema,
  }),
);

// zod-to-openapi doesn't support truly recursive (z.lazy) schemas, so the
// documented shape only types two levels deep. The actual API response is
// fully recursive at runtime (see account-head.service.ts's buildTree).
const accountHeadTreeLeafSchema = z.object({
  id: z.string().uuid(),
  code: z.string().nullable(),
  nameEn: z.string(),
  nameBn: z.string().nullable(),
  accountType: accountTypeCodeSchema,
  isGroup: z.boolean(),
  sortOrder: z.number(),
  depth: z.number(),
  path: z.string(),
  children: z.array(z.unknown()).openapi({ description: "Further nested AccountHeadTreeNode items" }),
});

export const accountHeadTreeNodeSchema = registry.register(
  "AccountHeadTreeNode",
  accountHeadTreeLeafSchema.extend({
    children: z.array(accountHeadTreeLeafSchema),
  }),
);

export const accountHeadTreeResponseSchema = registry.register(
  "AccountHeadTreeResponse",
  z.object({
    success: z.literal(true),
    data: z.array(accountHeadTreeNodeSchema),
  }),
);
