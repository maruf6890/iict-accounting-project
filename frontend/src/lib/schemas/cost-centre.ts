import { z } from "zod";

export const costCentreSchema = z.object({
  code: z.string().min(1, "Code is required").max(20),
  name: z.string().min(1, "Name is required").max(200),
  isInstitute: z.boolean().default(false),
  paAmount: z.number().min(0).default(0),
  remarks: z.string().max(500).optional(),
});

export type CostCentreFormValues = z.infer<typeof costCentreSchema>;
