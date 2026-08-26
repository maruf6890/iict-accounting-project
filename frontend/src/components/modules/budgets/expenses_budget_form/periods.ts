import { PeriodMeta } from "./types";

// Fixed 4 columns — not user-configurable, per the project decision.
export const PERIODS: PeriodMeta[] = [
  { key: "approved", label: "Approved Budget", sub: "2025-2026" },
  { key: "actual", label: "Actual Expenditure", sub: "as of 29.06.2026" },
  { key: "revised", label: "Revised Budget", sub: "2025-2026" },
  { key: "proposed", label: "Proposed Budget", sub: "2026-2027" },
];
