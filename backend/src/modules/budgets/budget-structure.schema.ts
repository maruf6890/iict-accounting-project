import { z } from "zod";
import { registry } from "@/openapi/registry";

// The full editable tree of a budget section, used by the budget forms:
// group › category › line item › one cell per period. Saving replaces the
// whole section at once (see budget-structure.service.ts).

const money = z.number().min(0).max(999_999_999_999.99);
const optionalText = (max: number) => z.string().trim().max(max).nullable().optional();
const name = z.string().trim().min(1).max(300);

const incomePeriodSchema = z.object({
  batchLabel: optionalText(200),
  count: z.number().int().min(0).nullable().optional(),
  rate: money.nullable().optional(),
  amount: money.default(0),
  allocatedAmount: money.nullable().optional(),
  universityPayablePercent: z.number().min(0).max(100).nullable().optional(),
});

const expensePeriodSchema = z.object({
  batchLabel: optionalText(200),
  quantity: z.number().min(0).max(99_999_999.99).nullable().optional(),
  unitLabel: optionalText(100),
  rate: money.nullable().optional(),
  amount: money.default(0),
  allocatedAmount: money.nullable().optional(),
});

/** Headings for the detailed pages' breakdown sub-columns, keyed by field. */
const detailLabelsSchema = z.record(z.string().trim().max(120)).nullable().optional();

const periodsOf = <T extends z.ZodTypeAny>(cell: T) =>
  z.object({ approved: cell, actual: cell, revised: cell, proposed: cell }).partial();

/** The surplus brought forward ("উদ্বৃত্ত"), added to the income of each period. */
const openingBalanceSchema = z
  .object({ approved: money, actual: money, revised: money, proposed: money })
  .partial()
  .nullable()
  .optional();

export const incomeSectionBodySchema = registry.register(
  "IncomeSectionRequest",
  z.object({
    openingBalance: openingBalanceSchema.openapi({
      description: "Surplus brought forward per period; null removes it, omitted leaves it as is",
    }),
    openingBalanceLabel: z.string().trim().max(300).nullable().optional(),
    groups: z
      .array(
        z.object({
          code: optionalText(20),
          name,
          nameBn: optionalText(300),
          categories: z
            .array(
              z.object({
                code: optionalText(20),
                name,
                nameBn: optionalText(300),
                showUniversityPayable: z.boolean().default(true),
                detailLabels: detailLabelsSchema,
                lineItems: z
                  .array(
                    z.object({
                      code: optionalText(30),
                      name,
                      nameBn: optionalText(300),
                      periods: periodsOf(incomePeriodSchema),
                    }),
                  )
                  .max(500),
              }),
            )
            .max(200),
        }),
      )
      .max(100),
  }),
);
export type IncomeSectionBody = z.infer<typeof incomeSectionBodySchema>;

export const FUNDING_SOURCES = ["Own Fund", "Central Revenue Fund"] as const;

export const expenseSectionBodySchema = registry.register(
  "ExpenseSectionRequest",
  z.object({
    groups: z
      .array(
        z.object({
          code: optionalText(20),
          name,
          nameBn: optionalText(300),
          categories: z
            .array(
              z.object({
                code: optionalText(20),
                name,
                nameBn: optionalText(300),
                detailLabels: detailLabelsSchema,
                remarks: optionalText(1000),
                lineItems: z
                  .array(
                    z.object({
                      code: optionalText(30),
                      name,
                      nameBn: optionalText(300),
                      remarks: optionalText(1000),
                      fundingSource: z.enum(FUNDING_SOURCES).default("Own Fund"),
                      periods: periodsOf(expensePeriodSchema),
                    }),
                  )
                  .max(500),
              }),
            )
            .max(200),
        }),
      )
      .max(100),
  }),
);
export type ExpenseSectionBody = z.infer<typeof expenseSectionBodySchema>;

export const budgetStructureResponseSchema = registry.register(
  "BudgetStructureResponse",
  z.object({
    success: z.literal(true),
    data: z.object({
      budget: z.object({ id: z.string(), title: z.string(), financialYear: z.string(), status: z.string() }),
      openingBalance: z.record(z.number()).nullable(),
      openingBalanceLabel: z.string().nullable(),
      rejectionReason: z.string().nullable(),
      rejectedAt: z.string().nullable(),
      actualAsOf: z.string().nullable().openapi({ description: "YYYY-MM-DD the actual column is up to" }),
      income: z.array(z.unknown()).openapi({ description: "Income groups › categories › line items › periods" }),
      expense: z.array(z.unknown()).openapi({ description: "Expense groups › categories › line items › periods" }),
    }),
  }),
);
