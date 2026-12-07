import type { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ApiError } from "@/utils/ApiError";
import * as service from "./budget.service";
import type {
  CreateBudgetBody,
  DuplicateBudgetBody,
  ListBudgetsQuery,
  RejectBudgetBody,
  UpdateBudgetBody,
} from "./budget.schema";

function userId(req: Request): service.Actor {
  if (!req.user) throw ApiError.unauthorized();
  return req.user;
}

export const listBudgetsHandler = asyncHandler(async (req: Request, res: Response) => {
  const result = await service.listBudgets(req.query as unknown as ListBudgetsQuery, userId(req));
  res.status(200).json({ success: true, ...result });
});

export const getBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  const budget = await service.getBudget(req.params.id, userId(req));
  res.status(200).json({ success: true, data: budget });
});

export const getBudgetSummaryHandler = asyncHandler(async (req: Request, res: Response) => {
  const summary = await service.getBudgetSummary(req.params.id, userId(req));
  res.status(200).json({ success: true, data: summary });
});

export const createBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  const budget = await service.createBudget(req.body as CreateBudgetBody, userId(req));
  res.status(201).json({ success: true, data: budget });
});

export const updateBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  const budget = await service.updateBudget(req.params.id, req.body as UpdateBudgetBody, userId(req));
  res.status(200).json({ success: true, data: budget });
});

export const submitBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  const budget = await service.submitBudget(req.params.id, userId(req));
  res.status(200).json({ success: true, data: budget });
});

export const approveBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  const budget = await service.approveBudget(req.params.id, userId(req));
  res.status(200).json({ success: true, data: budget });
});

export const rejectBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  const { reason } = req.body as RejectBudgetBody;
  const budget = await service.rejectBudget(req.params.id, userId(req), reason);
  res.status(200).json({ success: true, data: budget });
});

export const reviseBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  const budget = await service.reviseBudget(req.params.id, userId(req));
  res.status(200).json({ success: true, data: budget });
});

export const archiveBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  const budget = await service.archiveBudget(req.params.id, userId(req));
  res.status(200).json({ success: true, data: budget });
});

export const deleteBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  await service.deleteBudget(req.params.id, userId(req));
  res.status(204).send();
});

export const duplicateBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  const budget = await service.duplicateBudget(req.params.id, req.body as DuplicateBudgetBody, userId(req));
  res.status(201).json({ success: true, data: budget });
});
