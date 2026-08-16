import { z } from "zod";

export const accountingPeriodSchema = z
  .object({
    yearName: z.string().min(1, "Year name is required").max(20),
    periodStart: z.string().min(1, "Start date is required"),
    periodEnd: z.string().min(1, "End date is required"),
    isClosed: z.boolean().default(false),
  })
  .refine((v) => new Date(v.periodEnd) > new Date(v.periodStart), {
    message: "End date must be after start date",
    path: ["periodEnd"],
  });

export type AccountingPeriodFormValues = z.infer<typeof accountingPeriodSchema>;
