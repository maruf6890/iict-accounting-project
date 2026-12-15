import { formatBn } from "./bn";

/** Figures on the budget view, in Bengali digits. */
export function formatNumber(value: number | null | undefined): string {
  return formatBn(value);
}
