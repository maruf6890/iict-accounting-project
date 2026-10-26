import { Router } from "express";
import { z } from "zod";
import { validate, uuidParamSchema } from "@/middleware/validate";
import { requireAuthOrApiKey, requirePermission } from "@/middleware/auth";
import { registry, bearerAuth, apiKeyAuth, errorResponses, jsonResponse } from "@/openapi/registry";
import {
  accountHeadDetailResponseSchema,
  accountHeadListResponseSchema,
  accountHeadTreeResponseSchema,
  accountTypeCodeSchema,
  createAccountHeadBodySchema,
  listAccountHeadsQuerySchema,
  updateAccountHeadBodySchema,
} from "./account-head.schema";
import {
  createAccountHeadHandler,
  deleteAccountHeadHandler,
  getAccountHeadHandler,
  getAccountHeadTreeHandler,
  listAccountHeadsHandler,
  updateAccountHeadHandler,
} from "./account-head.controller";

export const accountHeadRouter = Router();

// Reads: any signed-in user, or an external system with an API key.
accountHeadRouter.use(requireAuthOrApiKey);

const treeQuerySchema = z.object({
  fundId: z.coerce.number().int().positive().optional(),
  accountType: accountTypeCodeSchema.optional(),
});

accountHeadRouter.get("/", validate({ query: listAccountHeadsQuerySchema }), listAccountHeadsHandler);
accountHeadRouter.get(
  "/tree",
  validate({ query: treeQuerySchema }),
  getAccountHeadTreeHandler,
);
accountHeadRouter.get("/:id", validate({ params: uuidParamSchema }), getAccountHeadHandler);

// Writes: require budget-editing permission.
accountHeadRouter.post(
  "/",
  requirePermission("edit_budget"),
  validate({ body: createAccountHeadBodySchema }),
  createAccountHeadHandler,
);
accountHeadRouter.patch(
  "/:id",
  requirePermission("edit_budget"),
  validate({ params: uuidParamSchema, body: updateAccountHeadBodySchema }),
  updateAccountHeadHandler,
);
accountHeadRouter.delete(
  "/:id",
  requirePermission("edit_budget"),
  validate({ params: uuidParamSchema }),
  deleteAccountHeadHandler,
);

const security = [{ [bearerAuth.name]: [] }];
const readSecurity = [{ [bearerAuth.name]: [] }, { [apiKeyAuth.name]: [] }];

registry.registerPath({
  method: "get",
  path: "/account-heads",
  tags: ["Account Heads"],
  summary: "List groups and account heads (paginated, filterable by fund)",
  security: readSecurity,
  request: { query: listAccountHeadsQuerySchema },
  responses: {
    200: jsonResponse(accountHeadListResponseSchema, "Paginated account head list"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "get",
  path: "/account-heads/tree",
  tags: ["Account Heads"],
  summary: "Get the chart of accounts as a nested tree (optionally for one fund)",
  security: readSecurity,
  request: { query: treeQuerySchema },
  responses: {
    200: jsonResponse(accountHeadTreeResponseSchema, "Nested account head tree"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "get",
  path: "/account-heads/{id}",
  tags: ["Account Heads"],
  summary: "Get an account head by id",
  security: readSecurity,
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: {
    200: jsonResponse(accountHeadDetailResponseSchema, "Account head detail"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "post",
  path: "/account-heads",
  tags: ["Account Heads"],
  summary: "Create a new account head",
  security,
  request: { body: { content: { "application/json": { schema: createAccountHeadBodySchema } } } },
  responses: {
    201: jsonResponse(accountHeadDetailResponseSchema, "Account head created"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "patch",
  path: "/account-heads/{id}",
  tags: ["Account Heads"],
  summary: "Update an account head",
  security,
  request: {
    params: z.object({ id: z.string().uuid() }),
    body: { content: { "application/json": { schema: updateAccountHeadBodySchema } } },
  },
  responses: {
    200: jsonResponse(accountHeadDetailResponseSchema, "Account head updated"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "delete",
  path: "/account-heads/{id}",
  tags: ["Account Heads"],
  summary: "Delete an account head (only if it has no children or line-item references)",
  security,
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: { 204: { description: "Account head deleted" }, ...errorResponses },
});
