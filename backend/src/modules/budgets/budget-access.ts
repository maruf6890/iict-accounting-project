import { ApiError } from "@/utils/ApiError";
import * as repo from "./budget.repository";
import type { BudgetRow } from "./budget.repository";

/** A DRAFT budget is private to the user who created it; every other status is visible to all signed-in users. */
export function canSeeBudget(row: Pick<BudgetRow, "status" | "created_by">, userId: string): boolean {
  return row.status !== "DRAFT" || row.created_by === userId;
}

/**
 * Loads a budget the user may see. Someone else's draft gets the same 404 as a
 * missing budget, so its existence isn't revealed.
 */
export async function requireVisibleBudget(id: string, userId: string): Promise<BudgetRow> {
  const row = await repo.findById(id);
  if (!row || row.deleted_at || !canSeeBudget(row, userId)) throw ApiError.notFound("Budget not found");
  return row;
}
