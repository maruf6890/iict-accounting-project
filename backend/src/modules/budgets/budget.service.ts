import { ApiError } from "@/utils/ApiError";
import * as repo from "./budget.repository";
import type { BudgetRow } from "./budget.repository";
import type {
  CreateBudgetBody,
  ListBudgetsQuery,
  UpdateBudgetBody,
} from "./budget.schema";

function toDto(row: BudgetRow) {
  return {
    id: row.id,
    title: row.title,
    titleBn: row.title_bn,
    financialYear: row.financial_year,
    status: row.status,
    details: row.details,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    deletedAt: row.deleted_at ? row.deleted_at.toISOString() : null,
    createdBy: row.created_by,
    updatedBy: row.updated_by,
    deletedBy: row.deleted_by,
    approvedAt: row.approved_at ? row.approved_at.toISOString() : null,
    approvedBy: row.approved_by,
  };
}

export async function listBudgets(filters: ListBudgetsQuery) {
  const { rows, total } = await repo.list(filters);
  return {
    data: rows.map(toDto),
    meta: {
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / filters.pageSize)),
    },
  };
}

async function requireBudget(id: string): Promise<BudgetRow> {
  const row = await repo.findById(id);
  if (!row || row.deleted_at) throw ApiError.notFound("Budget not found");
  return row;
}

export async function getBudget(id: string) {
  return toDto(await requireBudget(id));
}

export async function createBudget(body: CreateBudgetBody, userId: string) {
  const created = await repo.insert({
    title: body.title,
    titleBn: body.titleBn ?? null,
    financialYear: body.financialYear,
    details: body.details,
    createdBy: userId,
  });
  return toDto(created);
}

/** Budgets can only have their core fields edited while still a DRAFT. */
export async function updateBudget(id: string, body: UpdateBudgetBody, userId: string) {
  const existing = await requireBudget(id);
  if (existing.status !== "DRAFT") {
    throw ApiError.conflict("Only DRAFT budgets can be edited directly", [
      { field: "status", message: `Current status is ${existing.status}` },
    ]);
  }

  const updated = await repo.update(id, {
    title: body.title,
    titleBn: body.titleBn === undefined ? undefined : body.titleBn,
    financialYear: body.financialYear,
    details: body.details,
    updatedBy: userId,
  });
  if (!updated) throw ApiError.notFound("Budget not found");
  return toDto(updated);
}

// --- Status transitions -------------------------------------------------

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ["SUBMITTED", "ARCHIVED"],
  SUBMITTED: ["APPROVED", "REJECTED"],
  REJECTED: ["DRAFT", "ARCHIVED"],
  APPROVED: ["ARCHIVED"],
  ARCHIVED: [],
};

function assertTransition(from: string, to: string): void {
  const allowed = ALLOWED_TRANSITIONS[from] ?? [];
  if (!allowed.includes(to)) {
    throw ApiError.conflict(`Cannot move a budget from ${from} to ${to}`, [
      {
        field: "status",
        message: allowed.length > 0 ? `Allowed next states: ${allowed.join(", ")}` : "This is a terminal state",
      },
    ]);
  }
}

export async function submitBudget(id: string, userId: string) {
  const existing = await requireBudget(id);
  assertTransition(existing.status, "SUBMITTED");
  const updated = await repo.setStatus(id, "SUBMITTED", userId);
  return toDto(updated as BudgetRow);
}

export async function approveBudget(id: string, userId: string) {
  const existing = await requireBudget(id);
  assertTransition(existing.status, "APPROVED");
  const updated = await repo.setStatus(id, "APPROVED", userId, {
    approvedAt: new Date(),
    approvedBy: userId,
  });
  return toDto(updated as BudgetRow);
}

export async function rejectBudget(id: string, userId: string, reason?: string) {
  const existing = await requireBudget(id);
  assertTransition(existing.status, "REJECTED");

  const details = reason ? { ...existing.details, rejectionReason: reason } : existing.details;
  await repo.update(id, { details, updatedBy: userId });
  const updated = await repo.setStatus(id, "REJECTED", userId);
  return toDto(updated as BudgetRow);
}

/** Sends a REJECTED budget back to DRAFT so its line items can be revised. */
export async function reviseBudget(id: string, userId: string) {
  const existing = await requireBudget(id);
  assertTransition(existing.status, "DRAFT");
  const updated = await repo.setStatus(id, "DRAFT", userId);
  return toDto(updated as BudgetRow);
}

export async function archiveBudget(id: string, userId: string) {
  const existing = await requireBudget(id);
  assertTransition(existing.status, "ARCHIVED");
  const updated = await repo.setStatus(id, "ARCHIVED", userId);
  return toDto(updated as BudgetRow);
}

export async function deleteBudget(id: string, userId: string): Promise<void> {
  const existing = await requireBudget(id);
  if (existing.status !== "DRAFT") {
    const hint =
      existing.status === "ARCHIVED"
        ? "It is already archived and cannot be deleted."
        : "Archive it instead, or use /revise to bring it back to DRAFT first.";
    throw ApiError.conflict("Only DRAFT budgets can be deleted", [
      { field: "status", message: `Current status is ${existing.status}. ${hint}` },
    ]);
  }
  await repo.softDelete(id, userId);
}

/** Exposed for the income/expense modules to check editability without duplicating the rule. */
export async function assertEditable(budgetId: string): Promise<void> {
  const budget = await requireBudget(budgetId);
  if (budget.status !== "DRAFT") {
    throw ApiError.conflict("This budget is not editable in its current status", [
      { field: "status", message: `Current status is ${budget.status}. Only DRAFT budgets can be edited.` },
    ]);
  }
}

export async function getBudgetSummary(budgetId: string) {
  await requireBudget(budgetId);

  const [incomeRows, expenseRows] = await Promise.all([
    repo.getIncomeTotalsByPeriod(budgetId),
    repo.getExpenseTotalsByPeriod(budgetId),
  ]);

  const income: Record<string, number> = {};
  for (const row of incomeRows) income[row.period_key] = Number(row.total);

  const expense: Record<string, number> = {};
  for (const row of expenseRows) expense[row.period_key] = Number(row.total);

  const periodKeys = new Set([...Object.keys(income), ...Object.keys(expense)]);
  const netByPeriod: Record<string, number> = {};
  for (const key of periodKeys) {
    netByPeriod[key] = (income[key] ?? 0) - (expense[key] ?? 0);
  }

  return { budgetId, income, expense, netByPeriod };
}
