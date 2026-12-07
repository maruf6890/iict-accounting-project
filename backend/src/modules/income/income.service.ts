import { ApiError } from "@/utils/ApiError";
import { requireVisibleBudget } from "@/modules/budgets/budget-access";
import * as repo from "./income.repository";
import type {
  CreateIncomeCategoryBody,
  CreateIncomeGroupBody,
  CreateIncomeLineItemBody,
  UpdateIncomeCategoryBody,
  UpdateIncomeGroupBody,
  UpdateIncomeLineItemBody,
  UpsertIncomeLineItemPeriodBody,
} from "./income.schema";

function requireBudget(budgetId: string, userId: string) {
  return requireVisibleBudget(budgetId, { id: userId });
}

async function assertBudgetEditableById(budgetId: string, userId: string): Promise<void> {
  const budget = await requireBudget(budgetId, userId);
  if (budget.status !== "DRAFT") {
    throw ApiError.conflict("This budget is not editable in its current status", [
      { field: "status", message: `Current status is ${budget.status}. Only DRAFT budgets can be edited.` },
    ]);
  }
}

function groupToDto(row: repo.IncomeGroupRow) {
  return {
    id: row.id,
    budgetId: row.budget_id,
    name: row.name,
    nameBn: row.name_bn,
    sortOrder: row.sort_order,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function categoryToDto(row: repo.IncomeCategoryRow) {
  return {
    id: row.id,
    groupId: row.group_id,
    code: row.code,
    name: row.name,
    nameBn: row.name_bn,
    showUniversityPayable: row.show_university_payable,
    sortOrder: row.sort_order,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function lineItemToDto(row: repo.IncomeLineItemRow) {
  return {
    id: row.id,
    categoryId: row.category_id,
    accountHeadId: row.account_head_id,
    name: row.name,
    nameBn: row.name_bn,
    sortOrder: row.sort_order,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function periodToDto(row: repo.IncomeLineItemPeriodRow) {
  return {
    id: row.id,
    lineItemId: row.line_item_id,
    periodKey: row.period_key as UpsertIncomeLineItemPeriodBody["periodKey"],
    batchLabel: row.batch_label,
    count: row.count,
    rate: row.rate === null ? null : Number(row.rate),
    amount: Number(row.amount),
    allocatedAmount: row.allocated_amount === null ? null : Number(row.allocated_amount),
    universityPayablePercent:
      row.university_payable_percent === null ? null : Number(row.university_payable_percent),
  };
}

// --- Groups ---------------------------------------------------------------

export async function listGroups(budgetId: string, userId: string) {
  await requireBudget(budgetId, userId);
  const rows = await repo.listGroupsByBudget(budgetId);
  return rows.map(groupToDto);
}

export async function createGroup(body: CreateIncomeGroupBody, userId: string) {
  await assertBudgetEditableById(body.budgetId, userId);
  const created = await repo.insertGroup({
    budgetId: body.budgetId,
    name: body.name,
    nameBn: body.nameBn ?? null,
    sortOrder: body.sortOrder,
  });
  return groupToDto(created);
}

async function requireGroup(id: string, userId: string) {
  const group = await repo.findGroupById(id);
  if (!group) throw ApiError.notFound("Income group not found");
  await requireBudget(group.budget_id, userId);
  return group;
}

export async function getGroup(id: string, userId: string) {
  return groupToDto(await requireGroup(id, userId));
}

export async function updateGroup(id: string, body: UpdateIncomeGroupBody, userId: string) {
  const group = await requireGroup(id, userId);
  await assertBudgetEditableById(group.budget_id, userId);
  const updated = await repo.updateGroup(id, {
    name: body.name,
    nameBn: body.nameBn === undefined ? undefined : body.nameBn,
    sortOrder: body.sortOrder,
  });
  if (!updated) throw ApiError.notFound("Income group not found");
  return groupToDto(updated);
}

export async function deleteGroup(id: string, userId: string) {
  const group = await requireGroup(id, userId);
  await assertBudgetEditableById(group.budget_id, userId);
  if (await repo.groupHasCategories(id)) {
    throw ApiError.conflict("Cannot delete a group that still has categories", [
      { field: "id", message: "Delete its categories first" },
    ]);
  }
  await repo.deleteGroup(id);
}

// --- Categories -------------------------------------------------------------

export async function listCategories(groupId: string, userId: string) {
  await requireGroup(groupId, userId);
  const rows = await repo.listCategoriesByGroup(groupId);
  return rows.map(categoryToDto);
}

export async function createCategory(body: CreateIncomeCategoryBody, userId: string) {
  const group = await requireGroup(body.groupId, userId);
  await assertBudgetEditableById(group.budget_id, userId);
  const created = await repo.insertCategory({
    groupId: body.groupId,
    code: body.code ?? null,
    name: body.name,
    nameBn: body.nameBn ?? null,
    showUniversityPayable: body.showUniversityPayable,
    sortOrder: body.sortOrder,
  });
  return categoryToDto(created);
}

async function requireCategory(id: string, userId: string) {
  const category = await repo.findCategoryById(id);
  if (!category) throw ApiError.notFound("Income category not found");
  const budgetId = await repo.getBudgetIdForCategory(id);
  if (budgetId) await requireBudget(budgetId, userId);
  return category;
}

export async function getCategory(id: string, userId: string) {
  return categoryToDto(await requireCategory(id, userId));
}

export async function updateCategory(id: string, body: UpdateIncomeCategoryBody, userId: string) {
  await requireCategory(id, userId);
  const budgetId = await repo.getBudgetIdForCategory(id);
  if (budgetId) await assertBudgetEditableById(budgetId, userId);

  const updated = await repo.updateCategory(id, {
    code: body.code === undefined ? undefined : body.code,
    name: body.name,
    nameBn: body.nameBn === undefined ? undefined : body.nameBn,
    showUniversityPayable: body.showUniversityPayable,
    sortOrder: body.sortOrder,
  });
  if (!updated) throw ApiError.notFound("Income category not found");
  return categoryToDto(updated);
}

export async function deleteCategory(id: string, userId: string) {
  await requireCategory(id, userId);
  const budgetId = await repo.getBudgetIdForCategory(id);
  if (budgetId) await assertBudgetEditableById(budgetId, userId);
  if (await repo.categoryHasLineItems(id)) {
    throw ApiError.conflict("Cannot delete a category that still has line items", [
      { field: "id", message: "Delete its line items first" },
    ]);
  }
  await repo.deleteCategory(id);
}

// --- Line items -----------------------------------------------------------

export async function listLineItems(categoryId: string, userId: string) {
  await requireCategory(categoryId, userId);
  const rows = await repo.listLineItemsByCategory(categoryId);
  return rows.map(lineItemToDto);
}

export async function createLineItem(body: CreateIncomeLineItemBody, userId: string) {
  await requireCategory(body.categoryId, userId);
  const budgetId = await repo.getBudgetIdForCategory(body.categoryId);
  if (budgetId) await assertBudgetEditableById(budgetId, userId);

  const created = await repo.insertLineItem({
    categoryId: body.categoryId,
    accountHeadId: body.accountHeadId ?? null,
    name: body.name,
    nameBn: body.nameBn ?? null,
    sortOrder: body.sortOrder,
  });
  return lineItemToDto(created);
}

async function requireLineItem(id: string, userId: string) {
  const item = await repo.findLineItemById(id);
  if (!item) throw ApiError.notFound("Income line item not found");
  const budgetId = await repo.getBudgetIdForLineItem(id);
  if (budgetId) await requireBudget(budgetId, userId);
  return item;
}

export async function getLineItem(id: string, userId: string) {
  return lineItemToDto(await requireLineItem(id, userId));
}

export async function updateLineItem(id: string, body: UpdateIncomeLineItemBody, userId: string) {
  await requireLineItem(id, userId);
  const budgetId = await repo.getBudgetIdForLineItem(id);
  if (budgetId) await assertBudgetEditableById(budgetId, userId);

  const updated = await repo.updateLineItem(id, {
    accountHeadId: body.accountHeadId === undefined ? undefined : body.accountHeadId,
    name: body.name,
    nameBn: body.nameBn === undefined ? undefined : body.nameBn,
    sortOrder: body.sortOrder,
  });
  if (!updated) throw ApiError.notFound("Income line item not found");
  return lineItemToDto(updated);
}

export async function deleteLineItem(id: string, userId: string) {
  await requireLineItem(id, userId);
  const budgetId = await repo.getBudgetIdForLineItem(id);
  if (budgetId) await assertBudgetEditableById(budgetId, userId);
  await repo.deleteLineItem(id);
}

// --- Periods ----------------------------------------------------------

export async function listPeriods(lineItemId: string, userId: string) {
  await requireLineItem(lineItemId, userId);
  const rows = await repo.listPeriodsByLineItem(lineItemId);
  return rows.map(periodToDto);
}

export async function upsertPeriod(lineItemId: string, body: UpsertIncomeLineItemPeriodBody, userId: string) {
  await requireLineItem(lineItemId, userId);
  const budgetId = await repo.getBudgetIdForLineItem(lineItemId);
  if (budgetId) await assertBudgetEditableById(budgetId, userId);

  const updated = await repo.upsertPeriod({
    lineItemId,
    periodKey: body.periodKey,
    batchLabel: body.batchLabel ?? null,
    count: body.count ?? null,
    rate: body.rate ?? null,
    amount: body.amount,
    allocatedAmount: body.allocatedAmount ?? null,
    universityPayablePercent: body.universityPayablePercent ?? null,
  });
  return periodToDto(updated);
}

export async function deletePeriod(lineItemId: string, periodKey: string, userId: string) {
  await requireLineItem(lineItemId, userId);
  const budgetId = await repo.getBudgetIdForLineItem(lineItemId);
  if (budgetId) await assertBudgetEditableById(budgetId, userId);
  await repo.deletePeriod(lineItemId, periodKey);
}
