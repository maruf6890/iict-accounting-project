// src/lib/budget/rows.ts
import {
  BUDGET_CATEGORIES,
  type CategoryEntry,
  type CategoryValues,
  type DetailRow,
  type SubheadCalculationType,
  type SubheadConfig,
} from "@/lib/types/budget";

function emptyEntry(calculationType: SubheadCalculationType): CategoryEntry {
  switch (calculationType) {
    case "quantity_rate":
      return { batchLabel: "", quantity: 0, rate: 0, total: 0 };
    case "labeled_rate":
      return { rate: 0, total: 0 };
    case "lump_sum":
    default:
      return { description: "", total: 0 };
  }
}

export function emptyRow(
  calculationType: SubheadCalculationType,
  subsectionLabel = ""
): DetailRow {
  const values = BUDGET_CATEGORIES.reduce((acc, category) => {
    acc[category] = emptyEntry(calculationType);
    return acc;
  }, {} as CategoryValues<CategoryEntry>) as DetailRow["values"];

  return {
    id: crypto.randomUUID(),
    subsectionLabel,
    values,
  } as DetailRow;
}

/**
 * Builds the row set a sub-head's Details table should actually show,
 * based on its subsectionMode:
 *  - "none": always exactly one row (the subhead itself), never added
 *    to or removed
 *  - "predefined": exactly one row per fixed subsection, in the given
 *    order — existing values are matched back in by subsectionLabel,
 *    nothing here is user-typed
 *  - "freeform": the stored rows, as-is (or empty, ready for Add row)
 */
export function buildInitialRows(
  subhead: SubheadConfig,
  existingRows: DetailRow[]
): DetailRow[] {
  if (subhead.subsectionMode === "none") {
    return existingRows[0]
      ? [existingRows[0]]
      : [emptyRow(subhead.calculationType, subhead.name)];
  }

  if (subhead.subsectionMode === "predefined") {
    const byLabel = new Map(
      existingRows.map((row) => [row.subsectionLabel, row])
    );
    return (subhead.predefinedSubsections ?? []).map(
      (label) => byLabel.get(label) ?? emptyRow(subhead.calculationType, label)
    );
  }

  return existingRows;
}
