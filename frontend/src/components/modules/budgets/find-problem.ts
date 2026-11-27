import { PERIODS } from "./periods";

interface EditableGroup {
  name: string;
  categories: {
    name: string;
    lineItems: { name: string; periods: Record<string, object> }[];
  }[];
}

const NUMBER_FIELDS: Record<string, string> = {
  studentCount: "Count",
  ratePerHead: "Rate/head",
  quantity: "Qty",
  rate: "Rate",
  amount: "Amount",
  universityPayablePercent: "Univ. %",
};

function findBadNumber(cell: Record<string, string>): string | null {
  for (const [key, label] of Object.entries(NUMBER_FIELDS)) {
    const raw = cell[key];
    if (!raw) continue;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0) return `${label} can't be negative.`;
    if (key === "studentCount" && !Number.isInteger(value)) return `${label} must be a whole number.`;
    if (key === "universityPayablePercent" && value > 100) return `${label} can't be more than 100.`;
  }
  return null;
}

/** The first thing the backend would reject, described by where it is on screen. */
export function findProblem(groups: EditableGroup[]): string | null {
  for (const [gi, group] of groups.entries()) {
    if (!group.name.trim()) return `Group ${gi + 1} needs a name.`;
    for (const [ci, category] of group.categories.entries()) {
      if (!category.name.trim()) return `Category ${ci + 1} in "${group.name}" needs a name.`;
      for (const [li, item] of category.lineItems.entries()) {
        if (!item.name.trim()) return `Line item ${li + 1} in "${category.name}" needs a name.`;
        for (const period of PERIODS) {
          const problem = findBadNumber(item.periods[period.key] as Record<string, string>);
          if (problem) return `"${item.name}" in group "${group.name}", ${period.label}: ${problem}`;
        }
      }
    }
  }
  return null;
}
