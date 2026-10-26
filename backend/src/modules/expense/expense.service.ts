import { ApiError } from "@/utils/ApiError";
import * as budgetRepo from "@/modules/budgets/budget.repository";
import * as repo from "./expense.repository";
import type {
  CreateExpenseCategoryBody,
  CreateExpenseGroupBody,
  CreateExpenseLineItemBody,
  UpdateExpenseCategoryBody,
  UpdateExpenseGroupBody,
  UpdateExpenseLineItemBody,
  UpsertExpenseLineItemPeriodBody,
} from "./expense.schema";

async function requireBudget(budgetId: string) {
  const budget = await budgetRepo.findById(budgetId);
  if (!budget || budget.deleted_at) throw ApiError.notFound("Budget not found");
  return budget;
}

async function assertBudgetEditableById(budgetId: string): Promise<void> {
  const budget = await requireBudget(budgetId);
  if (budget.status !== "DRAFT") {
    throw ApiError.conflict("This budget is not editable in its current status", [
      { field: "status", message: `Current status is ${budget.status}. Only DRAFT budgets can be edited.` },
    ]);
  }
}

function groupToDto(row: repo.ExpenseGroupRow) {
  return {
    id: row.id,
    budgetId: row.budget_id,
    code: row.code,
    name: row.name,
    nameBn: row.name_bn,
    sortOrder: row.sort_order,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function categoryToDto(row: repo.ExpenseCategoryRow) {
  return {
    id: row.id,
    groupId: row.group_id,
    code: row.code,
    name: row.name,
    nameBn: row.name_bn,
    sortOrder: row.sort_order,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function lineItemToDto(row: repo.ExpenseLineItemRow) {
  return {
    id: row.id,
    categoryId: row.category_id,
    accountHeadId: row.account_head_id,
    name: row.name,
    nameBn: row.name_bn,
    fundingSource: row.funding_source as CreateExpenseLineItemBody["fundingSource"],
    sortOrder: row.sort_order,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function periodToDto(row: repo.ExpenseLineItemPeriodRow) {
  return {
    id: row.id,
    lineItemId: row.line_item_id,
    periodKey: row.period_key as UpsertExpenseLineItemPeriodBody["periodKey"],
    batchLabel: row.batch_label,
    quantity: row.quantity === null ? null : Number(row.quantity),
    unitLabel: row.unit_label,
    rate: row.rate === null ? null : Number(row.rate),
    amount: Number(row.amount),
    allocatedAmount: row.allocated_amount === null ? null : Number(row.allocated_amount),
  };
}

// --- Groups ---------------------------------------------------------------

export async function listGroups(budgetId: string) {
  await requireBudget(budgetId);
  const rows = await repo.listGroupsByBudget(budgetId);
  return rows.map(groupToDto);
}

export async function createGroup(body: CreateExpenseGroupBody) {
  await assertBudgetEditableById(body.budgetId);
  const created = await repo.insertGroup({
    budgetId: body.budgetId,
    code: body.code ?? null,
    name: body.name,
    nameBn: body.nameBn ?? null,
    sortOrder: body.sortOrder,
  });
  return groupToDto(created);
}

async function requireGroup(id: string) {
  const group = await repo.findGroupById(id);
  if (!group) throw ApiError.notFound("Expense group not found");
  return group;
}

export async function getGroup(id: string) {
  return groupToDto(await requireGroup(id));
}

export async function updateGroup(id: string, body: UpdateExpenseGroupBody) {
  const group = await requireGroup(id);
  await assertBudgetEditableById(group.budget_id);
  const updated = await repo.updateGroup(id, {
    code: body.code === undefined ? undefined : body.code,
    name: body.name,
    nameBn: body.nameBn === undefined ? undefined : body.nameBn,
    sortOrder: body.sortOrder,
  });
  if (!updated) throw ApiError.notFound("Expense group not found");
  return groupToDto(updated);
}

export async function deleteGroup(id: string) {
  const group = await requireGroup(id);
  await assertBudgetEditableById(group.budget_id);
  if (await repo.groupHasCategories(id)) {
    throw ApiError.conflict("Cannot delete a group that still has categories", [
      { field: "id", message: "Delete its categories first" },
    ]);
  }
  await repo.deleteGroup(id);
}

// --- Categories -------------------------------------------------------------

export async function listCategories(groupId: string) {
  await requireGroup(groupId);
  const rows = await repo.listCategoriesByGroup(groupId);
  return rows.map(categoryToDto);
}

export async function createCategory(body: CreateExpenseCategoryBody) {
  const group = await requireGroup(body.groupId);
  await assertBudgetEditableById(group.budget_id);
  const created = await repo.insertCategory({
    groupId: body.groupId,
    code: body.code ?? null,
    name: body.name,
    nameBn: body.nameBn ?? null,
    sortOrder: body.sortOrder,
  });
  return categoryToDto(created);
}

async function requireCategory(id: string) {
  const category = await repo.findCategoryById(id);
  if (!category) throw ApiError.notFound("Expense category not found");
  return category;
}

export async function getCategory(id: string) {
  return categoryToDto(await requireCategory(id));
}

export async function updateCategory(id: string, body: UpdateExpenseCategoryBody) {
  await requireCategory(id);
  const budgetId = await repo.getBudgetIdForCategory(id);
  if (budgetId) await assertBudgetEditableById(budgetId);

  const updated = await repo.updateCategory(id, {
    code: body.code === undefined ? undefined : body.code,
    name: body.name,
    nameBn: body.nameBn === undefined ? undefined : body.nameBn,
    sortOrder: body.sortOrder,
  });
  if (!updated) throw ApiError.notFound("Expense category not found");
  return categoryToDto(updated);
}

export async function deleteCategory(id: string) {
  await requireCategory(id);
  const budgetId = await repo.getBudgetIdForCategory(id);
  if (budgetId) await assertBudgetEditableById(budgetId);
  if (await repo.categoryHasLineItems(id)) {
    throw ApiError.conflict("Cannot delete a category that still has line items", [
      { field: "id", message: "Delete its line items first" },
    ]);
  }
  await repo.deleteCategory(id);
}

// --- Line items -----------------------------------------------------------

export async function listLineItems(categoryId: string) {
  await requireCategory(categoryId);
  const rows = await repo.listLineItemsByCategory(categoryId);
  return rows.map(lineItemToDto);
}

export async function createLineItem(body: CreateExpenseLineItemBody) {
  await requireCategory(body.categoryId);
  const budgetId = await repo.getBudgetIdForCategory(body.categoryId);
  if (budgetId) await assertBudgetEditableById(budgetId);

  const created = await repo.insertLineItem({
    categoryId: body.categoryId,
    accountHeadId: body.accountHeadId ?? null,
    name: body.name,
    nameBn: body.nameBn ?? null,
    fundingSource: body.fundingSource,
    sortOrder: body.sortOrder,
  });
  return lineItemToDto(created);
}

async function requireLineItem(id: string) {
  const item = await repo.findLineItemById(id);
  if (!item) throw ApiError.notFound("Expense line item not found");
  return item;
}

export async function getLineItem(id: string) {
  return lineItemToDto(await requireLineItem(id));
}

export async function updateLineItem(id: string, body: UpdateExpenseLineItemBody) {
  await requireLineItem(id);
  const budgetId = await repo.getBudgetIdForLineItem(id);
  if (budgetId) await assertBudgetEditableById(budgetId);

  const updated = await repo.updateLineItem(id, {
    accountHeadId: body.accountHeadId === undefined ? undefined : body.accountHeadId,
    name: body.name,
    nameBn: body.nameBn === undefined ? undefined : body.nameBn,
    fundingSource: body.fundingSource,
    sortOrder: body.sortOrder,
  });
  if (!updated) throw ApiError.notFound("Expense line item not found");
  return lineItemToDto(updated);
}

export async function deleteLineItem(id: string) {
  await requireLineItem(id);
  const budgetId = await repo.getBudgetIdForLineItem(id);
  if (budgetId) await assertBudgetEditableById(budgetId);
  await repo.deleteLineItem(id);
}

// --- Periods ----------------------------------------------------------

export async function listPeriods(lineItemId: string) {
  await requireLineItem(lineItemId);
  const rows = await repo.listPeriodsByLineItem(lineItemId);
  return rows.map(periodToDto);
}

export async function upsertPeriod(lineItemId: string, body: UpsertExpenseLineItemPeriodBody) {
  await requireLineItem(lineItemId);
  const budgetId = await repo.getBudgetIdForLineItem(lineItemId);
  if (budgetId) await assertBudgetEditableById(budgetId);

  const updated = await repo.upsertPeriod({
    lineItemId,
    periodKey: body.periodKey,
    batchLabel: body.batchLabel ?? null,
    quantity: body.quantity ?? null,
    unitLabel: body.unitLabel ?? null,
    rate: body.rate ?? null,
    amount: body.amount,
    allocatedAmount: body.allocatedAmount ?? null,
  });
  return periodToDto(updated);
}

export async function deletePeriod(lineItemId: string, periodKey: string) {
  await requireLineItem(lineItemId);
  const budgetId = await repo.getBudgetIdForLineItem(lineItemId);
  if (budgetId) await assertBudgetEditableById(budgetId);
  await repo.deletePeriod(lineItemId, periodKey);
}
