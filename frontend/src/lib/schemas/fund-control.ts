import { z } from "zod";

export const fundControlSchema = z.object({
  code: z.string().min(1, "Code is required").max(20),
  fundControlName: z.string().min(1, "Fund control name is required").max(255),
  remarks: z.string().max(1000).optional(),
  isPlanningAndDevelopment: z.boolean().default(false),
  costCenterMode: z.enum(["ALLOCATION", "NONE"]).default("NONE"),
  isActive: z.boolean().default(true),
  assignedEmployeeIds: z.array(z.number().int()).default([]),
});

export type FundControlFormValues = z.infer<typeof fundControlSchema>;
