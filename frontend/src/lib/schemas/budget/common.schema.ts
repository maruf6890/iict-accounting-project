// src/schemas/budget/common.schema.ts
import { z } from "zod";
import type { SubheadCalculationType } from "@/lib/types/budget";

export const budgetModuleSchema = z.enum(["income", "expense"]);
export const budgetStatusSchema = z.enum(["draft", "finalized"]);
export const budgetCategorySchema = z.enum([
  "approved",
  "actual",
  "revised",
  "proposed",
]);
export const subheadCalculationTypeSchema = z.enum([
  "quantity_rate",
  "lump_sum",
  "labeled_rate",
]);

export const quantityRateEntrySchema = z.object({
  batchLabel: z.string().min(1, "Enter a batch or semester label"),
  quantity: z.coerce.number().min(0, "Quantity can't be negative"),
  rate: z.coerce.number().min(0, "Rate can't be negative"),
  total: z.coerce.number().min(0),
});

export const lumpSumEntrySchema = z.object({
  description: z.string().optional(),
  total: z.coerce.number().min(0, "Total can't be negative"),
});

export const labeledRateEntrySchema = z.object({
  rate: z.coerce.number().min(0, "Rate can't be negative"),
  total: z.coerce.number().min(0, "Total can't be negative"),
});

function categoryValuesSchema<T extends z.ZodTypeAny>(entry: T) {
  return z.object({
    approved: entry,
    actual: entry,
    revised: entry,
    proposed: entry,
  });
}

export const quantityRateRowSchema = z.object({
  id: z.string(),
  subsectionLabel: z.string().min(1, "Enter a subsection label"),
  values: categoryValuesSchema(quantityRateEntrySchema),
});

export const lumpSumRowSchema = z.object({
  id: z.string(),
  subsectionLabel: z.string().min(1, "Enter a subsection label"),
  values: categoryValuesSchema(lumpSumEntrySchema),
});

export const labeledRateRowSchema = z.object({
  id: z.string(),
  subsectionLabel: z.string().min(1, "Enter a subsection label"),
  values: categoryValuesSchema(labeledRateEntrySchema),
});

export const detailRowSchema = z.union([
  quantityRateRowSchema,
  lumpSumRowSchema,
  labeledRateRowSchema,
]);

/** Pick the right row schema for a sub-head based on its configured calculation type */
export function getRowSchema(calculationType: SubheadCalculationType) {
  switch (calculationType) {
    case "quantity_rate":
      return quantityRateRowSchema;
    case "labeled_rate":
      return labeledRateRowSchema;
    case "lump_sum":
    default:
      return lumpSumRowSchema;
  }
}

export const detailRowsBySubheadSchema = z.record(
  z.string(),
  z.array(detailRowSchema)
);

export const budgetDocumentSchema = z.object({
  id: z.string(),
  module: budgetModuleSchema,
  title: z.string().min(1, "Title is required"),
  financialYear: z
    .string()
    .regex(/^\d{4}-\d{4}$/, "Use the YYYY-YYYY format, e.g. 2026-2027"),
  status: budgetStatusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
  details: detailRowsBySubheadSchema,
});

export type QuantityRateEntryInput = z.infer<typeof quantityRateEntrySchema>;
export type LumpSumEntryInput = z.infer<typeof lumpSumEntrySchema>;
export type LabeledRateEntryInput = z.infer<typeof labeledRateEntrySchema>;
export type QuantityRateRowInput = z.infer<typeof quantityRateRowSchema>;
export type LumpSumRowInput = z.infer<typeof lumpSumRowSchema>;
export type LabeledRateRowInput = z.infer<typeof labeledRateRowSchema>;
export type DetailRowInput = z.infer<typeof detailRowSchema>;
export type BudgetDocumentInput = z.infer<typeof budgetDocumentSchema>;
