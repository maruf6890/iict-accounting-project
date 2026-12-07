"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { PeriodKey } from "./types";

export interface PeriodYears {
  /** The year the approved, actual and revised columns belong to, e.g. "2025-2026". */
  previous: string;
  /** The budget's own year, the proposed column, e.g. "2026-2027". */
  current: string;
}

/** Same rule as the printed PDF: the budget year is the proposed one, the year before is the rest. */
export function periodYearsOf(financialYear: string | undefined): PeriodYears | null {
  if (!financialYear) return null;
  const m = financialYear.match(/^(\d{4})-(\d{4})$/);
  if (!m) return { previous: financialYear, current: financialYear };
  const [start, end] = [Number(m[1]), Number(m[2])];
  return { previous: `${start - 1}-${end - 1}`, current: financialYear };
}

const PeriodYearsContext = createContext<PeriodYears | null>(null);

export function PeriodYearsProvider({ years, children }: { years: PeriodYears | null; children: ReactNode }) {
  return <PeriodYearsContext.Provider value={years}>{children}</PeriodYearsContext.Provider>;
}

const shortYear = (year: string) => year.replace(/^(\d{4})-\d{2}(\d{2})$/, "$1-$2");

/**
 * The small text under each column heading, taken from the budget's financial
 * year (so a 2027-2028 budget doesn't say 2025-2026). `short` gives "2025-26".
 */
export function usePeriodSubs(short = false): Record<PeriodKey, string> | null {
  const years = useContext(PeriodYearsContext);
  return useMemo(() => {
    if (!years) return null;
    const fmtYear = short ? shortYear : (y: string) => y;
    const previous = fmtYear(years.previous);
    return {
      approved: previous,
      actual: previous,
      revised: previous,
      proposed: fmtYear(years.current),
    };
  }, [years, short]);
}
