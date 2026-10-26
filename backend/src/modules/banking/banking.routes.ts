import { Router, type Request, type Response } from "express";
import type { ZodTypeAny } from "zod";
import { validate } from "@/middleware/validate";
import { requireAuth, requireAuthOrApiKey, requirePermission } from "@/middleware/auth";
import { registry, bearerAuth, apiKeyAuth, errorResponses, jsonResponse } from "@/openapi/registry";
import { asyncHandler } from "@/utils/asyncHandler";
import {
  bankAccountResponseSchema,
  bankResponseSchema,
  branchResponseSchema,
  createBankAccountBodySchema,
  createBankBodySchema,
  createBranchBodySchema,
  detailOf,
  idParamSchema,
  listBankAccountsQuerySchema,
  listBranchesQuerySchema,
  listOf,
  updateBankAccountBodySchema,
  updateBankBodySchema,
  updateBranchBodySchema,
  type ListBankAccountsQuery,
} from "./banking.schema";
import * as service from "./banking.service";

const id = (req: Request) => Number(req.params.id);
const canEdit = requirePermission("edit_budget");

// --- Banks and branches: staff only ---

export const bankRouter = Router();
bankRouter.use(requireAuth);

bankRouter.get("/", asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await service.listBanks() });
}));
bankRouter.get("/:id", validate({ params: idParamSchema }), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.getBank(id(req)) });
}));
bankRouter.post("/", canEdit, validate({ body: createBankBodySchema }), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await service.createBank(req.body) });
}));
bankRouter.patch("/:id", canEdit, validate({ params: idParamSchema, body: updateBankBodySchema }), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.updateBank(id(req), req.body) });
}));
bankRouter.delete("/:id", canEdit, validate({ params: idParamSchema }), asyncHandler(async (req, res) => {
  await service.deleteBank(id(req));
  res.status(204).send();
}));

export const branchRouter = Router();
branchRouter.use(requireAuth);

branchRouter.get("/", validate({ query: listBranchesQuerySchema }), asyncHandler(async (req, res) => {
  const { bankId } = req.query as { bankId?: number };
  res.json({ success: true, data: await service.listBranches(bankId) });
}));
branchRouter.get("/:id", validate({ params: idParamSchema }), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.getBranch(id(req)) });
}));
branchRouter.post("/", canEdit, validate({ body: createBranchBodySchema }), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await service.createBranch(req.body) });
}));
branchRouter.patch("/:id", canEdit, validate({ params: idParamSchema, body: updateBranchBodySchema }), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.updateBranch(id(req), req.body) });
}));
branchRouter.delete("/:id", canEdit, validate({ params: idParamSchema }), asyncHandler(async (req, res) => {
  await service.deleteBranch(id(req));
  res.status(204).send();
}));

// --- Bank accounts: readable by external systems with an API key ---

export const bankAccountRouter = Router();
bankAccountRouter.use(requireAuthOrApiKey);

bankAccountRouter.get("/", validate({ query: listBankAccountsQuerySchema }), asyncHandler(async (req: Request, res: Response) => {
  res.json({ success: true, data: await service.listBankAccounts(req.query as unknown as ListBankAccountsQuery) });
}));
bankAccountRouter.get("/:id", validate({ params: idParamSchema }), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.getBankAccount(id(req)) });
}));
bankAccountRouter.post("/", canEdit, validate({ body: createBankAccountBodySchema }), asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await service.createBankAccount(req.body) });
}));
bankAccountRouter.patch("/:id", canEdit, validate({ params: idParamSchema, body: updateBankAccountBodySchema }), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.updateBankAccount(id(req), req.body) });
}));
bankAccountRouter.delete("/:id", canEdit, validate({ params: idParamSchema }), asyncHandler(async (req, res) => {
  await service.deleteBankAccount(id(req));
  res.status(204).send();
}));

// --- OpenAPI ---

const staff = [{ [bearerAuth.name]: [] }];
const staffOrKey = [{ [bearerAuth.name]: [] }, { [apiKeyAuth.name]: [] }];

function documentCrud(opts: {
  path: string;
  tag: string;
  noun: string;
  item: ZodTypeAny;
  create: ZodTypeAny;
  update: ZodTypeAny;
  listQuery?: ZodTypeAny;
  readSecurity: typeof staff;
}) {
  const list = listOf(`${opts.tag.replace(/\s/g, "")}ListResponse`, opts.item);
  const detail = detailOf(`${opts.tag.replace(/\s/g, "")}DetailResponse`, opts.item);
  const idPath = `${opts.path}/{id}`;
  const params = idParamSchema;
  registry.registerPath({
    method: "get", path: opts.path, tags: [opts.tag], summary: `List ${opts.noun}s`,
    security: opts.readSecurity, request: opts.listQuery ? { query: opts.listQuery as never } : undefined,
    responses: { 200: jsonResponse(list, `${opts.noun}s`), ...errorResponses },
  });
  registry.registerPath({
    method: "get", path: idPath, tags: [opts.tag], summary: `Get a ${opts.noun}`,
    security: opts.readSecurity, request: { params },
    responses: { 200: jsonResponse(detail, opts.noun), ...errorResponses },
  });
  registry.registerPath({
    method: "post", path: opts.path, tags: [opts.tag], summary: `Create a ${opts.noun}`, security: staff,
    request: { body: { content: { "application/json": { schema: opts.create } } } },
    responses: { 201: jsonResponse(detail, `${opts.noun} created`), ...errorResponses },
  });
  registry.registerPath({
    method: "patch", path: idPath, tags: [opts.tag], summary: `Update a ${opts.noun}`, security: staff,
    request: { params, body: { content: { "application/json": { schema: opts.update } } } },
    responses: { 200: jsonResponse(detail, `${opts.noun} updated`), ...errorResponses },
  });
  registry.registerPath({
    method: "delete", path: idPath, tags: [opts.tag], summary: `Delete a ${opts.noun}`, security: staff,
    request: { params }, responses: { 204: { description: `${opts.noun} deleted` }, ...errorResponses },
  });
}

documentCrud({
  path: "/banks", tag: "Banks", noun: "bank", item: bankResponseSchema,
  create: createBankBodySchema, update: updateBankBodySchema, readSecurity: staff,
});
documentCrud({
  path: "/bank-branches", tag: "Bank Branches", noun: "bank branch", item: branchResponseSchema,
  create: createBranchBodySchema, update: updateBranchBodySchema, listQuery: listBranchesQuerySchema, readSecurity: staff,
});
documentCrud({
  path: "/bank-accounts", tag: "Bank Accounts", noun: "bank account", item: bankAccountResponseSchema,
  create: createBankAccountBodySchema, update: updateBankAccountBodySchema, listQuery: listBankAccountsQuerySchema,
  readSecurity: staffOrKey,
});
