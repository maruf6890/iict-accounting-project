import { Router } from "express";
import { z } from "zod";
import { validate, uuidParamSchema } from "@/middleware/validate";
import { requireAuth, staffOnly, accountantOnly } from "@/middleware/auth";
import { registry, bearerAuth, errorResponses, jsonResponse } from "@/openapi/registry";
import {
  createIncomeCategoryBodySchema,
  createIncomeGroupBodySchema,
  createIncomeLineItemBodySchema,
  incomeCategoryDetailResponseSchema,
  incomeCategoryListResponseSchema,
  incomeGroupDetailResponseSchema,
  incomeGroupListResponseSchema,
  incomeLineItemDetailResponseSchema,
  incomeLineItemListResponseSchema,
  incomeLineItemPeriodDetailResponseSchema,
  incomeLineItemPeriodListResponseSchema,
  listIncomeCategoriesQuerySchema,
  listIncomeGroupsQuerySchema,
  listIncomeLineItemsQuerySchema,
  periodKeySchema,
  updateIncomeCategoryBodySchema,
  updateIncomeGroupBodySchema,
  updateIncomeLineItemBodySchema,
  upsertIncomeLineItemPeriodBodySchema,
} from "./income.schema";
import {
  createCategoryHandler,
  createGroupHandler,
  createLineItemHandler,
  deleteCategoryHandler,
  deleteGroupHandler,
  deleteLineItemHandler,
  deletePeriodHandler,
  getCategoryHandler,
  getGroupHandler,
  getLineItemHandler,
  listCategoriesHandler,
  listGroupsHandler,
  listLineItemsHandler,
  listPeriodsHandler,
  updateCategoryHandler,
  updateGroupHandler,
  updateLineItemHandler,
  upsertPeriodHandler,
} from "./income.controller";

export const incomeRouter = Router();
incomeRouter.use(requireAuth, staffOnly);


// Groups
incomeRouter.get("/income-groups", validate({ query: listIncomeGroupsQuerySchema }), listGroupsHandler);
incomeRouter.post(
  "/income-groups",
  accountantOnly,
  validate({ body: createIncomeGroupBodySchema }),
  createGroupHandler,
);
incomeRouter.get("/income-groups/:id", validate({ params: uuidParamSchema }), getGroupHandler);
incomeRouter.patch(
  "/income-groups/:id",
  accountantOnly,
  validate({ params: uuidParamSchema, body: updateIncomeGroupBodySchema }),
  updateGroupHandler,
);
incomeRouter.delete(
  "/income-groups/:id",
  accountantOnly,
  validate({ params: uuidParamSchema }),
  deleteGroupHandler,
);

// Categories
incomeRouter.get(
  "/income-categories",
  validate({ query: listIncomeCategoriesQuerySchema }),
  listCategoriesHandler,
);
incomeRouter.post(
  "/income-categories",
  accountantOnly,
  validate({ body: createIncomeCategoryBodySchema }),
  createCategoryHandler,
);
incomeRouter.get("/income-categories/:id", validate({ params: uuidParamSchema }), getCategoryHandler);
incomeRouter.patch(
  "/income-categories/:id",
  accountantOnly,
  validate({ params: uuidParamSchema, body: updateIncomeCategoryBodySchema }),
  updateCategoryHandler,
);
incomeRouter.delete(
  "/income-categories/:id",
  accountantOnly,
  validate({ params: uuidParamSchema }),
  deleteCategoryHandler,
);

// Line items
incomeRouter.get(
  "/income-line-items",
  validate({ query: listIncomeLineItemsQuerySchema }),
  listLineItemsHandler,
);
incomeRouter.post(
  "/income-line-items",
  accountantOnly,
  validate({ body: createIncomeLineItemBodySchema }),
  createLineItemHandler,
);
incomeRouter.get("/income-line-items/:id", validate({ params: uuidParamSchema }), getLineItemHandler);
incomeRouter.patch(
  "/income-line-items/:id",
  accountantOnly,
  validate({ params: uuidParamSchema, body: updateIncomeLineItemBodySchema }),
  updateLineItemHandler,
);
incomeRouter.delete(
  "/income-line-items/:id",
  accountantOnly,
  validate({ params: uuidParamSchema }),
  deleteLineItemHandler,
);

// Periods (nested under a line item)
incomeRouter.get(
  "/income-line-items/:lineItemId/periods",
  validate({ params: z.object({ lineItemId: z.string().uuid() }) }),
  listPeriodsHandler,
);
incomeRouter.put(
  "/income-line-items/:lineItemId/periods",
  accountantOnly,
  validate({
    params: z.object({ lineItemId: z.string().uuid() }),
    body: upsertIncomeLineItemPeriodBodySchema,
  }),
  upsertPeriodHandler,
);
incomeRouter.delete(
  "/income-line-items/:lineItemId/periods/:periodKey",
  accountantOnly,
  validate({
    params: z.object({ lineItemId: z.string().uuid(), periodKey: periodKeySchema }),
  }),
  deletePeriodHandler,
);

// --- OpenAPI ---------------------------------------------------------------

const security = [{ [bearerAuth.name]: [] }];
const idParam = z.object({ id: z.string().uuid() });

registry.registerPath({
  method: "get",
  path: "/income-groups",
  tags: ["Income"],
  summary: "List income groups for a budget",
  security,
  request: { query: listIncomeGroupsQuerySchema },
  responses: { 200: jsonResponse(incomeGroupListResponseSchema, "Income groups"), ...errorResponses },
});
registry.registerPath({
  method: "post",
  path: "/income-groups",
  tags: ["Income"],
  summary: "Create an income group under a budget",
  security,
  request: { body: { content: { "application/json": { schema: createIncomeGroupBodySchema } } } },
  responses: { 201: jsonResponse(incomeGroupDetailResponseSchema, "Group created"), ...errorResponses },
});
registry.registerPath({
  method: "get",
  path: "/income-groups/{id}",
  tags: ["Income"],
  summary: "Get an income group by id",
  security,
  request: { params: idParam },
  responses: { 200: jsonResponse(incomeGroupDetailResponseSchema, "Group detail"), ...errorResponses },
});
registry.registerPath({
  method: "patch",
  path: "/income-groups/{id}",
  tags: ["Income"],
  summary: "Update an income group",
  security,
  request: {
    params: idParam,
    body: { content: { "application/json": { schema: updateIncomeGroupBodySchema } } },
  },
  responses: { 200: jsonResponse(incomeGroupDetailResponseSchema, "Group updated"), ...errorResponses },
});
registry.registerPath({
  method: "delete",
  path: "/income-groups/{id}",
  tags: ["Income"],
  summary: "Delete an income group (must have no categories)",
  security,
  request: { params: idParam },
  responses: { 204: { description: "Group deleted" }, ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/income-categories",
  tags: ["Income"],
  summary: "List income categories for a group",
  security,
  request: { query: listIncomeCategoriesQuerySchema },
  responses: {
    200: jsonResponse(incomeCategoryListResponseSchema, "Income categories"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "post",
  path: "/income-categories",
  tags: ["Income"],
  summary: "Create an income category under a group",
  security,
  request: { body: { content: { "application/json": { schema: createIncomeCategoryBodySchema } } } },
  responses: {
    201: jsonResponse(incomeCategoryDetailResponseSchema, "Category created"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "get",
  path: "/income-categories/{id}",
  tags: ["Income"],
  summary: "Get an income category by id",
  security,
  request: { params: idParam },
  responses: {
    200: jsonResponse(incomeCategoryDetailResponseSchema, "Category detail"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "patch",
  path: "/income-categories/{id}",
  tags: ["Income"],
  summary: "Update an income category",
  security,
  request: {
    params: idParam,
    body: { content: { "application/json": { schema: updateIncomeCategoryBodySchema } } },
  },
  responses: {
    200: jsonResponse(incomeCategoryDetailResponseSchema, "Category updated"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "delete",
  path: "/income-categories/{id}",
  tags: ["Income"],
  summary: "Delete an income category (must have no line items)",
  security,
  request: { params: idParam },
  responses: { 204: { description: "Category deleted" }, ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/income-line-items",
  tags: ["Income"],
  summary: "List income line items for a category",
  security,
  request: { query: listIncomeLineItemsQuerySchema },
  responses: {
    200: jsonResponse(incomeLineItemListResponseSchema, "Income line items"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "post",
  path: "/income-line-items",
  tags: ["Income"],
  summary: "Create an income line item under a category",
  security,
  request: { body: { content: { "application/json": { schema: createIncomeLineItemBodySchema } } } },
  responses: {
    201: jsonResponse(incomeLineItemDetailResponseSchema, "Line item created"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "get",
  path: "/income-line-items/{id}",
  tags: ["Income"],
  summary: "Get an income line item by id",
  security,
  request: { params: idParam },
  responses: {
    200: jsonResponse(incomeLineItemDetailResponseSchema, "Line item detail"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "patch",
  path: "/income-line-items/{id}",
  tags: ["Income"],
  summary: "Update an income line item",
  security,
  request: {
    params: idParam,
    body: { content: { "application/json": { schema: updateIncomeLineItemBodySchema } } },
  },
  responses: {
    200: jsonResponse(incomeLineItemDetailResponseSchema, "Line item updated"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "delete",
  path: "/income-line-items/{id}",
  tags: ["Income"],
  summary: "Delete an income line item",
  security,
  request: { params: idParam },
  responses: { 204: { description: "Line item deleted" }, ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/income-line-items/{lineItemId}/periods",
  tags: ["Income"],
  summary: "List the approved/actual/revised/proposed figures for a line item",
  security,
  request: { params: z.object({ lineItemId: z.string().uuid() }) },
  responses: {
    200: jsonResponse(incomeLineItemPeriodListResponseSchema, "Line item periods"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "put",
  path: "/income-line-items/{lineItemId}/periods",
  tags: ["Income"],
  summary: "Create or update a single period figure for a line item (upsert by periodKey)",
  security,
  request: {
    params: z.object({ lineItemId: z.string().uuid() }),
    body: { content: { "application/json": { schema: upsertIncomeLineItemPeriodBodySchema } } },
  },
  responses: {
    200: jsonResponse(incomeLineItemPeriodDetailResponseSchema, "Period upserted"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "delete",
  path: "/income-line-items/{lineItemId}/periods/{periodKey}",
  tags: ["Income"],
  summary: "Delete a specific period figure from a line item",
  security,
  request: {
    params: z.object({ lineItemId: z.string().uuid(), periodKey: periodKeySchema }),
  },
  responses: { 204: { description: "Period deleted" }, ...errorResponses },
});
