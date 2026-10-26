import type { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import * as service from "./account-head.service";
import type {
  CreateAccountHeadBody,
  ListAccountHeadsQuery,
  UpdateAccountHeadBody,
} from "./account-head.schema";

export const listAccountHeadsHandler = asyncHandler(async (req: Request, res: Response) => {
  const result = await service.listAccountHeads(req.query as unknown as ListAccountHeadsQuery);
  res.status(200).json({ success: true, ...result });
});

export const getAccountHeadTreeHandler = asyncHandler(async (req: Request, res: Response) => {
  const { accountType, fundId } = req.query as { accountType?: string; fundId?: number };
  const tree = await service.getAccountHeadTree({ accountType, fundId });
  res.status(200).json({ success: true, data: tree });
});

export const getAccountHeadHandler = asyncHandler(async (req: Request, res: Response) => {
  const head = await service.getAccountHead(req.params.id);
  res.status(200).json({ success: true, data: head });
});

export const createAccountHeadHandler = asyncHandler(async (req: Request, res: Response) => {
  const head = await service.createAccountHead(req.body as CreateAccountHeadBody);
  res.status(201).json({ success: true, data: head });
});

export const updateAccountHeadHandler = asyncHandler(async (req: Request, res: Response) => {
  const head = await service.updateAccountHead(req.params.id, req.body as UpdateAccountHeadBody);
  res.status(200).json({ success: true, data: head });
});

export const deleteAccountHeadHandler = asyncHandler(async (req: Request, res: Response) => {
  await service.deleteAccountHead(req.params.id);
  res.status(204).send();
});
