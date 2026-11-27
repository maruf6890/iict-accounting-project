import { ApiError } from "@/lib/api";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** True when no budget can exist at this address: the server said so, or the ID is malformed. */
export function isMissingBudget(budgetId: string, error: unknown) {
  if (!(error instanceof ApiError)) return false;
  return error.status === 404 || (error.status === 400 && !UUID.test(budgetId));
}
