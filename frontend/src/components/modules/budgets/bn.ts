import type { PeriodKey } from "./types";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** Western digits to Bengali ones, leaving everything else: "2025-26" -> "২০২৫-২৬". */
export function toBnDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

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

/** Bengali digits back to western ones, for storing what was typed: "১২.৫" -> "12.5". */
export function toEnDigits(input: string): string {
  return input.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}
