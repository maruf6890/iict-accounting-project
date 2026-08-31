// src/schemas/budget/create-budget.schema.ts
import { z } from "zod";
import { budgetModuleSchema } from "./common.schema";

// Powers the "Add new budget" modal: the user only chooses a title and
// the proposed financial year; the workspace (Summary + Details, all four
// category columns) is created empty and filled in afterwards.
export const createBudgetSchema = z.object({
  module: budgetModuleSchema,
  title: z.string().min(1, "Title is required").max(120),
  titleBn: z.string().max(120).optional(),
  financialYear: z
    .string()
    .regex(/^\d{4}-\d{4}$/, "Use the YYYY-YYYY format, e.g. 2026-2027"),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
