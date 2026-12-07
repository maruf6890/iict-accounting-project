import { ApiError } from "@/utils/ApiError";
import type { AccessTokenPayload } from "@/utils/jwt";
import * as repo from "./budget.repository";
import { requireVisibleBudget } from "./budget-access";
import * as duplicate from "./budget-duplicate.service";
import type { BudgetRow } from "./budget.repository";
import type {
  CreateBudgetBody,
  DuplicateBudgetBody,
  ListBudgetsQuery,
  UpdateBudgetBody,
} from "./budget.schema";

/** The signed-in user performing the action. */
export type Actor = Pick<AccessTokenPayload, "sub" | "role">;

type Creators = Map<string, { name: string; title: string }>;

function toDto(row: BudgetRow, creators?: Creators) {
  const creator = creators?.get(row.created_by);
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
    createdByName: creator?.name ?? null,
    createdByTitle: creator?.title ?? null,
    updatedBy: row.updated_by,
    deletedBy: row.deleted_by,
    approvedAt: row.approved_at ? row.approved_at.toISOString() : null,
    approvedBy: row.approved_by,
  };
}

export async function listBudgets(filters: ListBudgetsQuery, actor: Actor) {
  const { rows, total } = await repo.list(filters, { id: actor.sub, role: actor.role });
  const creators = await repo.findCreators([...new Set(rows.map((r) => r.created_by))]);
  return {
    data: rows.map((row) => toDto(row, creators)),
    meta: {
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / filters.pageSize)),
    },
  };
}

function requireBudget(id: string, actor: Actor): Promise<BudgetRow> {
  return requireVisibleBudget(id, { id: actor.sub, role: actor.role });
}

export async function getBudget(id: string, actor: Actor) {
  const row = await requireBudget(id, actor);
  return toDto(row, await repo.findCreators([row.created_by]));
}

export async function createBudget(body: CreateBudgetBody, actor: Actor) {
  const created = await repo.insert({
    title: body.title,
    titleBn: body.titleBn ?? null,
    financialYear: body.financialYear,
    details: body.details,
    createdBy: actor.sub,
  });
  return toDto(created);
}

/** Budgets can only have their core fields edited while still a DRAFT. */
export async function updateBudget(id: string, body: UpdateBudgetBody, actor: Actor) {
  const existing = await requireBudget(id, actor);
  if (existing.status !== "DRAFT") {
    throw ApiError.conflict("Only DRAFT budgets can be edited directly", [
      { field: "status", message: `Current status is ${existing.status}` },
    ]);
  }

  // actualAsOf lives in the details; merge it so the rest of them are kept.
  let details = body.details;
  if (body.actualAsOf !== undefined) {
    details = { ...(body.details ?? existing.details) };
    if (body.actualAsOf) details.actualAsOf = body.actualAsOf;
    else delete details.actualAsOf;
  }

  const updated = await repo.update(id, {
    title: body.title,
    titleBn: body.titleBn === undefined ? undefined : body.titleBn,
    financialYear: body.financialYear,
    details,
    updatedBy: actor.sub,
  });
  if (!updated) throw ApiError.notFound("Budget not found");
  return toDto(updated);
}

// --- Status transitions -------------------------------------------------

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ["SUBMITTED", "ARCHIVED"],
  SUBMITTED: ["APPROVED", "REJECTED"],
  REJECTED: ["DRAFT", "ARCHIVED"],
  APPROVED: [], // approved budgets are final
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

export async function submitBudget(id: string, actor: Actor) {
  const existing = await requireBudget(id, actor);
  assertTransition(existing.status, "SUBMITTED");
  // A fresh submission starts a new review, so the last rejection no longer applies.
  if ("rejectedAt" in existing.details || "rejectionReason" in existing.details) {
    const { rejectedAt: _at, rejectionReason: _reason, ...details } = existing.details;
    void _at;
    void _reason;
    await repo.update(id, { details, updatedBy: actor.sub });
  }
  const updated = await repo.setStatus(id, "SUBMITTED", actor.sub);
  return toDto(updated as BudgetRow);
}

export async function approveBudget(id: string, actor: Actor) {
  const existing = await requireBudget(id, actor);
  assertTransition(existing.status, "APPROVED");
  const updated = await repo.setStatus(id, "APPROVED", actor.sub, {
    approvedAt: new Date(),
    approvedBy: actor.sub,
  });
  return toDto(updated as BudgetRow);
}

export async function rejectBudget(id: string, actor: Actor, reason?: string) {
  const existing = await requireBudget(id, actor);
  assertTransition(existing.status, "REJECTED");

  // Keep when it was rejected and why; a rejection without a reason clears an older one.
  const details: Record<string, unknown> = { ...existing.details, rejectedAt: new Date().toISOString() };
  if (reason) details.rejectionReason = reason;
  else delete details.rejectionReason;
  await repo.update(id, { details, updatedBy: actor.sub });
  const updated = await repo.setStatus(id, "REJECTED", actor.sub);
  return toDto(updated as BudgetRow);
}

/** Sends a REJECTED budget back to DRAFT so its line items can be revised. */
export async function reviseBudget(id: string, actor: Actor) {
  const existing = await requireBudget(id, actor);
  assertTransition(existing.status, "DRAFT");
  const updated = await repo.setStatus(id, "DRAFT", actor.sub);
  return toDto(updated as BudgetRow);
}

export async function archiveBudget(id: string, actor: Actor) {
  const existing = await requireBudget(id, actor);
  assertTransition(existing.status, "ARCHIVED");
  const updated = await repo.setStatus(id, "ARCHIVED", actor.sub);
  return toDto(updated as BudgetRow);
}

export async function duplicateBudget(id: string, body: DuplicateBudgetBody, actor: Actor) {
  return toDto(await duplicate.duplicateBudget(id, body, actor));
}

export async function deleteBudget(id: string, actor: Actor): Promise<void> {
  const existing = await requireBudget(id, actor);
  if (existing.status !== "DRAFT") {
    const hint =
      existing.status === "ARCHIVED"
        ? "It is already archived and cannot be deleted."
        : "Archive it instead, or use /revise to bring it back to DRAFT first.";
    throw ApiError.conflict("Only DRAFT budgets can be deleted", [
      { field: "status", message: `Current status is ${existing.status}. ${hint}` },
    ]);
  }
  await repo.softDelete(id, actor.sub);
}

export async function getBudgetSummary(budgetId: string, actor: Actor) {
  await requireBudget(budgetId, actor);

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
