import { ApiError } from "@/utils/ApiError";
import type { UserRole } from "@/utils/jwt";
import * as repo from "./budget.repository";
import type { BudgetRow } from "./budget.repository";

/** Who is looking. Staff routes can omit the role; only guests are treated differently. */
export interface Viewer {
  id: string;
  role?: UserRole;
}

/**
 * Guests see approved budgets only. Everyone else sees every budget except
 * other people's drafts, which are private to their creator.
 */
export function canSeeBudget(row: Pick<BudgetRow, "status" | "created_by">, viewer: Viewer): boolean {
  if (viewer.role === "guest") return row.status === "APPROVED";
  return row.status !== "DRAFT" || row.created_by === viewer.id;
}

/**
 * Loads a budget the viewer may see. A hidden budget gets the same 404 as a
 * missing one, so its existence isn't revealed.
 */
export async function requireVisibleBudget(id: string, viewer: Viewer): Promise<BudgetRow> {
  const row = await repo.findById(id);
  if (!row || row.deleted_at || !canSeeBudget(row, viewer)) throw ApiError.notFound("Budget not found");
  return row;
}
