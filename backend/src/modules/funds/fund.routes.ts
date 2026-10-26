import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { validate } from "@/middleware/validate";
import { requireAuthOrApiKey, requirePermission } from "@/middleware/auth";
import { registry, bearerAuth, apiKeyAuth, errorResponses, jsonResponse } from "@/openapi/registry";
import { asyncHandler } from "@/utils/asyncHandler";
import { accountHeadTreeNodeSchema } from "@/modules/account-heads/account-head.schema";
import {
  createFundBodySchema,
  fundAccountHeadListResponseSchema,
  fundCodeParamSchema,
  fundDetailResponseSchema,
  fundHeadsQuerySchema,
  fundListResponseSchema,
  fundResponseSchema,
  listFundsQuerySchema,
  updateFundBodySchema,
  type CreateFundBody,
  type FundHeadsQuery,
  type ListFundsQuery,
  type UpdateFundBody,
} from "./fund.schema";
import * as service from "./fund.service";

export const fundRouter = Router();

// Reads: any signed-in user, or an external system with an API key.
fundRouter.use(requireAuthOrApiKey);

fundRouter.get(
  "/",
  validate({ query: listFundsQuerySchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await service.listFunds(req.query as unknown as ListFundsQuery);
    res.status(200).json({ success: true, ...result });
  }),
);

fundRouter.get(
  "/:code",
  validate({ params: fundCodeParamSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: await service.getFund(req.params.code) });
  }),
);

fundRouter.get(
  "/:code/groups",
  validate({ params: fundCodeParamSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: await service.listFundGroups(req.params.code) });
  }),
);

fundRouter.get(
  "/:code/account-heads",
  validate({ params: fundCodeParamSchema, query: fundHeadsQuerySchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await service.listFundAccountHeads(
      req.params.code,
      req.query as unknown as FundHeadsQuery,
    );
    res.status(200).json({ success: true, ...result });
  }),
);

fundRouter.get(
  "/:code/tree",
  validate({ params: fundCodeParamSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: await service.getFundTree(req.params.code) });
  }),
);

// Writes: require budget-editing permission (API keys never pass this).
fundRouter.post(
  "/",
  requirePermission("edit_budget"),
  validate({ body: createFundBodySchema }),
  asyncHandler(async (req: Request, res: Response) => {
    res.status(201).json({ success: true, data: await service.createFund(req.body as CreateFundBody) });
  }),
);

fundRouter.patch(
  "/:code",
  requirePermission("edit_budget"),
  validate({ params: fundCodeParamSchema, body: updateFundBodySchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const fund = await service.updateFund(req.params.code, req.body as UpdateFundBody);
    res.status(200).json({ success: true, data: fund });
  }),
);

fundRouter.delete(
  "/:code",
  requirePermission("edit_budget"),
  validate({ params: fundCodeParamSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    await service.deleteFund(req.params.code);
    res.status(204).send();
  }),
);

const writeSecurity = [{ [bearerAuth.name]: [] }];
const readSecurity = [{ [bearerAuth.name]: [] }, { [apiKeyAuth.name]: [] }];
const codeParam = z.object({ code: z.string().openapi({ example: "78754" }) });

registry.registerPath({
  method: "get",
  path: "/funds",
  tags: ["Funds"],
  summary: "List fund controls",
  security: readSecurity,
  request: { query: listFundsQuerySchema },
  responses: { 200: jsonResponse(fundListResponseSchema, "Paginated fund list"), ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/funds/{code}",
  tags: ["Funds"],
  summary: "Get a fund by code",
  security: readSecurity,
  request: { params: codeParam },
  responses: { 200: jsonResponse(fundDetailResponseSchema, "Fund detail"), ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/funds/{code}/groups",
  tags: ["Funds"],
  summary: "List the groups in a fund",
  security: readSecurity,
  request: { params: codeParam },
  responses: {
    200: jsonResponse(
      z.object({ success: z.literal(true), data: z.array(fundAccountHeadListResponseSchema.shape.data.element) }),
      "Groups in the fund",
    ),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "get",
  path: "/funds/{code}/account-heads",
  tags: ["Funds"],
  summary: "List the account heads in a fund (filter by group code, changes since)",
  security: readSecurity,
  request: { params: codeParam, query: fundHeadsQuerySchema },
  responses: {
    200: jsonResponse(fundAccountHeadListResponseSchema, "Account heads in the fund"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "get",
  path: "/funds/{code}/tree",
  tags: ["Funds"],
  summary: "Get a fund's full group › account head tree",
  security: readSecurity,
  request: { params: codeParam },
  responses: {
    200: jsonResponse(
      z.object({
        success: z.literal(true),
        data: z.object({ fund: fundResponseSchema, tree: z.array(accountHeadTreeNodeSchema) }),
      }),
      "Fund with its tree",
    ),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "post",
  path: "/funds",
  tags: ["Funds"],
  summary: "Create a fund",
  security: writeSecurity,
  request: { body: { content: { "application/json": { schema: createFundBodySchema } } } },
  responses: { 201: jsonResponse(fundDetailResponseSchema, "Fund created"), ...errorResponses },
});

registry.registerPath({
  method: "patch",
  path: "/funds/{code}",
  tags: ["Funds"],
  summary: "Update a fund (set isActive=false to retire it)",
  security: writeSecurity,
  request: {
    params: codeParam,
    body: { content: { "application/json": { schema: updateFundBodySchema } } },
  },
  responses: { 200: jsonResponse(fundDetailResponseSchema, "Fund updated"), ...errorResponses },
});

registry.registerPath({
  method: "delete",
  path: "/funds/{code}",
  tags: ["Funds"],
  summary: "Delete an empty fund",
  security: writeSecurity,
  request: { params: codeParam },
  responses: { 204: { description: "Fund deleted" }, ...errorResponses },
});
