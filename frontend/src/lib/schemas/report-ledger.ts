import { z } from "zod";

// ============================================================================
// Reports — Ledger
// ============================================================================

// SelectField always hands back a string value, so each id field is validated
// as a required string first, then coerced to the number the mock-data layer
// (fundControlId / accountId / periodId) actually keys on.
const requiredIdField = (label: string) =>
    z
        .string()
        .min(1, `${label} is required`)
        .transform((value) => Number(value));

export const ledgerFilterSchema = z
    .object({
        periodId: requiredIdField("Financial Year"),
        fundControlId: requiredIdField("Fund Control"),
        accountId: requiredIdField("Account Head"),
        dateFrom: z.date({ message: "Date From is required" }),
        dateTo: z.date({ message: "Date To is required" }),
        reportFormat: z.enum(["pdf", "html"]).default("pdf"),
    })
    .refine((data) => data.dateTo >= data.dateFrom, {
        message: "Date To cannot be earlier than Date From",
        path: ["dateTo"],
    });

export type LedgerFilterInput = z.infer<typeof ledgerFilterSchema>;

/** Raw, pre-validation shape the form keeps in state — ids are strings (from SelectField) until Preview is clicked. */
export interface LedgerFilterFormState {
    periodId?: string;
    fundControlId?: string;
    accountId?: string;
    dateFrom?: Date;
    dateTo?: Date;
    reportFormat: "pdf" | "html";
}