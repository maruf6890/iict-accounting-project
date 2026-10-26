import type { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import * as service from "./period.service";
import type { CreatePeriodBody, ListPeriodsQuery, UpdatePeriodBody } from "./period.schema";

export const listPeriodsHandler = asyncHandler(async (req: Request, res: Response) => {
  const result = await service.listPeriods(req.query as unknown as ListPeriodsQuery);
  res.status(200).json({ success: true, ...result });
});

export const getCurrentPeriodHandler = asyncHandler(async (req: Request, res: Response) => {
  const asOf = req.query.asOf as string | undefined;
  const period = await service.getCurrentPeriod(asOf);
  res.status(200).json({ success: true, data: period });
});

export const getPeriodHandler = asyncHandler(async (req: Request, res: Response) => {
  const period = await service.getPeriod(Number(req.params.id));
  res.status(200).json({ success: true, data: period });
});

export const createPeriodHandler = asyncHandler(async (req: Request, res: Response) => {
  const period = await service.createPeriod(req.body as CreatePeriodBody);
  res.status(201).json({ success: true, data: period });
});

export const updatePeriodHandler = asyncHandler(async (req: Request, res: Response) => {
  const period = await service.updatePeriod(Number(req.params.id), req.body as UpdatePeriodBody);
  res.status(200).json({ success: true, data: period });
});

export const closePeriodHandler = asyncHandler(async (req: Request, res: Response) => {
  const period = await service.closePeriod(Number(req.params.id));
  res.status(200).json({ success: true, data: period });
});

export const reopenPeriodHandler = asyncHandler(async (req: Request, res: Response) => {
  const period = await service.reopenPeriod(Number(req.params.id));
  res.status(200).json({ success: true, data: period });
});

export const deletePeriodHandler = asyncHandler(async (req: Request, res: Response) => {
  await service.deletePeriod(Number(req.params.id));
  res.status(204).send();
});
