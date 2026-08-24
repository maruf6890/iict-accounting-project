// src/mock/budget/income-budgets.mock.ts
import type { BudgetDocument, BudgetListItem, QuantityRateRow } from "@/lib/types/budget";

export const mockIncomeBudgetList: BudgetListItem[] = [
  {
    id: "income-2026-2027",
    module: "income",
    title: "Income budget 2026-2027",
    financialYear: "2026-2027",
    status: "draft",
    updatedAt: "2026-08-20T10:15:00.000Z",
  },
  {
    id: "income-2025-2026",
    module: "income",
    title: "Income budget 2025-2026",
    financialYear: "2025-2026",
    status: "finalized",
    updatedAt: "2025-06-30T09:00:00.000Z",
  },
];

// Sub-head 101 (admission application fee) rows, seeded with the figures
// from the source workbook so the Details/Summary UI has something real
// to render against while the backend isn't connected yet.
const subhead101Rows: QuantityRateRow[] = [
  {
    id: "101-row-1",
    subsectionLabel: "PGD in IT",
    values: {
      approved: { batchLabel: "9th", quantity: 50, rate: 500, total: 25000 },
      actual: { batchLabel: "9th", quantity: 30, rate: 500, total: 15000 },
      revised: { batchLabel: "9th", quantity: 30, rate: 500, total: 15000 },
      proposed: { batchLabel: "9th", quantity: 30, rate: 500, total: 15000 },
    },
  },
  {
    id: "101-row-2",
    subsectionLabel: "Web development batch",
    values: {
      approved: { batchLabel: "6th & 7th", quantity: 0, rate: 300, total: 0 },
      actual: { batchLabel: "6th & 7th", quantity: 0, rate: 0, total: 0 },
      revised: { batchLabel: "6th & 7th", quantity: 0, rate: 0, total: 0 },
      proposed: { batchLabel: "6th & 7th", quantity: 0, rate: 0, total: 0 },
    },
  },
  {
    id: "101-row-3",
    subsectionLabel: "Masters in IT",
    values: {
      approved: { batchLabel: "8th", quantity: 130, rate: 500, total: 65000 },
      actual: { batchLabel: "8th", quantity: 78, rate: 500, total: 39000 },
      revised: { batchLabel: "8th", quantity: 78, rate: 500, total: 39000 },
      proposed: { batchLabel: "8th", quantity: 120, rate: 500, total: 60000 },
    },
  },
  {
    id: "101-row-4",
    subsectionLabel: "DCA",
    values: {
      approved: { batchLabel: "DCA-3rd batch", quantity: 0, rate: 500, total: 0 },
      actual: { batchLabel: "DCA-3rd batch", quantity: 0, rate: 0, total: 0 },
      revised: { batchLabel: "DCA-3rd batch", quantity: 0, rate: 0, total: 0 },
      proposed: { batchLabel: "DCA-3rd batch", quantity: 0, rate: 0, total: 0 },
    },
  },
];

export const mockIncomeBudgetDocuments: Record<string, BudgetDocument> = {
  "income-2026-2027": {
    id: "income-2026-2027",
    module: "income",
    title: "Income budget 2026-2027",
    financialYear: "2026-2027",
    status: "draft",
    createdAt: "2026-08-01T09:00:00.000Z",
    updatedAt: "2026-08-20T10:15:00.000Z",
    details: {
      "101": subhead101Rows,
    },
  },
};
