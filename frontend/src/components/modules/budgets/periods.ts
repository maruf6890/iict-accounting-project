import { PeriodMeta } from "./types";

// Fixed 4 columns per the project decision — not user-configurable.
export const PERIODS: PeriodMeta[] = [
  { key: "approved", label: "Approved", sub: "2025-26" },
  { key: "actual", label: "Actual", sub: "as of 29.06.26" },
  { key: "revised", label: "Revised", sub: "2025-26" },
  { key: "proposed", label: "Proposed", sub: "2026-27" },
];
