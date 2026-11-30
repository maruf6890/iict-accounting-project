import type { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ApiError } from "@/utils/ApiError";
import * as service from "./expense.service";
import type {
  CreateExpenseCategoryBody,
  CreateExpenseGroupBody,
  CreateExpenseLineItemBody,
  UpdateExpenseCategoryBody,
  UpdateExpenseGroupBody,
  UpdateExpenseLineItemBody,
  UpsertExpenseLineItemPeriodBody,
} from "./expense.schema";

function userId(req: Request): string {
  if (!req.user) throw ApiError.unauthorized();
  return req.user.sub;
}

// Groups
export const listGroupsHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.listGroups(req.query.budgetId as string, userId(req));
  res.status(200).json({ success: true, data });
});
export const createGroupHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.createGroup(req.body as CreateExpenseGroupBody, userId(req));
  res.status(201).json({ success: true, data });
});
export const getGroupHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.getGroup(req.params.id, userId(req));
  res.status(200).json({ success: true, data });
});
export const updateGroupHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.updateGroup(req.params.id, req.body as UpdateExpenseGroupBody, userId(req));
  res.status(200).json({ success: true, data });
});
export const deleteGroupHandler = asyncHandler(async (req: Request, res: Response) => {
  await service.deleteGroup(req.params.id, userId(req));
  res.status(204).send();
});

// Categories
export const listCategoriesHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.listCategories(req.query.groupId as string, userId(req));
  res.status(200).json({ success: true, data });
});
export const createCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.createCategory(req.body as CreateExpenseCategoryBody, userId(req));
  res.status(201).json({ success: true, data });
});
export const getCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.getCategory(req.params.id, userId(req));
  res.status(200).json({ success: true, data });
});
export const updateCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.updateCategory(req.params.id, req.body as UpdateExpenseCategoryBody, userId(req));
  res.status(200).json({ success: true, data });
});
export const deleteCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
  await service.deleteCategory(req.params.id, userId(req));
  res.status(204).send();
});

// Line items
export const listLineItemsHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.listLineItems(req.query.categoryId as string, userId(req));
  res.status(200).json({ success: true, data });
});
export const createLineItemHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.createLineItem(req.body as CreateExpenseLineItemBody, userId(req));
  res.status(201).json({ success: true, data });
});
export const getLineItemHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.getLineItem(req.params.id, userId(req));
  res.status(200).json({ success: true, data });
});
export const updateLineItemHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.updateLineItem(req.params.id, req.body as UpdateExpenseLineItemBody, userId(req));
  res.status(200).json({ success: true, data });
});
export const deleteLineItemHandler = asyncHandler(async (req: Request, res: Response) => {
  await service.deleteLineItem(req.params.id, userId(req));
  res.status(204).send();
});

// Periods
export const listPeriodsHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.listPeriods(req.params.lineItemId, userId(req));
  res.status(200).json({ success: true, data });
});
export const upsertPeriodHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await service.upsertPeriod(
    req.params.lineItemId,
    req.body as UpsertExpenseLineItemPeriodBody,
    userId(req),
  );
  res.status(200).json({ success: true, data });
});
export const deletePeriodHandler = asyncHandler(async (req: Request, res: Response) => {
  await service.deletePeriod(req.params.lineItemId, req.params.periodKey, userId(req));
  res.status(204).send();
});
