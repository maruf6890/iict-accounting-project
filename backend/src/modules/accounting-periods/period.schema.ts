import { z } from "zod";
import { registry } from "@/openapi/registry";

const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Must be an ISO date (YYYY-MM-DD)");

export const createPeriodBodySchema = registry.register(
  "CreatePeriodRequest",
  z
    .object({
      yearName: z.string().trim().min(1).max(50).openapi({ example: "2026-2027" }),
      periodStart: isoDateSchema.openapi({ example: "2026-07-01" }),
      periodEnd: isoDateSchema.openapi({ example: "2027-06-30" }),
    })
    .refine((v) => v.periodEnd > v.periodStart, {
      message: "periodEnd must be after periodStart",
      path: ["periodEnd"],
    }),
);
export type CreatePeriodBody = z.infer<typeof createPeriodBodySchema>;

export const updatePeriodBodySchema = registry.register(
  "UpdatePeriodRequest",
  z
    .object({
      yearName: z.string().trim().min(1).max(50).optional(),
      periodStart: isoDateSchema.optional(),
      periodEnd: isoDateSchema.optional(),
    })
    .refine((v) => !(v.periodStart && v.periodEnd) || v.periodEnd > v.periodStart, {
      message: "periodEnd must be after periodStart",
      path: ["periodEnd"],
    }),
);
export type UpdatePeriodBody = z.infer<typeof updatePeriodBodySchema>;

export const listPeriodsQuerySchema = z.object({
  isClosed: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  search: z.string().trim().min(1).max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type ListPeriodsQuery = z.infer<typeof listPeriodsQuerySchema>;

export const periodIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const periodResponseSchema = registry.register(
  "PeriodResponse",
  z.object({
    id: z.number(),
    yearName: z.string(),
    periodStart: z.string(),
    periodEnd: z.string(),
    isClosed: z.boolean(),
    createdAt: z.string(),
  }),
);

export const periodListResponseSchema = registry.register(
  "PeriodListResponse",
  z.object({
    success: z.literal(true),
    data: z.array(periodResponseSchema),
    meta: z.object({
      page: z.number(),
      pageSize: z.number(),
      total: z.number(),
      totalPages: z.number(),
    }),
  }),
);

export const periodDetailResponseSchema = registry.register(
  "PeriodDetailResponse",
  z.object({
    success: z.literal(true),
    data: periodResponseSchema,
  }),
);
