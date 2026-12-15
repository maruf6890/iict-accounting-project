import type { PeriodKey } from "./types";

import { toBnDigits, toEnDigits } from "@/lib/bn";

export { toBnDigits, toEnDigits };

/** A figure in Bengali digits with the PDF's grouping: 1299798 -> "১,২৯৯,৭৯৮". */
export function formatBn(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  if (!value) return "০";
  return toBnDigits((Math.round(value * 100) / 100).toLocaleString("en-US"));
}

/** Column names, as the printed budget words them. */
export const BN_PERIOD_LABEL: Record<PeriodKey, string> = {
  approved: "অনুমোদিত",
  actual: "প্রকৃত",
  revised: "সংশোধিত",
  proposed: "প্রস্তাবিত",
};

