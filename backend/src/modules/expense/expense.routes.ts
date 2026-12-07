import { Router } from "express";
import { z } from "zod";
import { validate, uuidParamSchema } from "@/middleware/validate";
import { requireAuth, staffOnly, accountantOnly } from "@/middleware/auth";
import { registry, bearerAuth, errorResponses, jsonResponse } from "@/openapi/registry";
import {
  createExpenseCategoryBodySchema,
  createExpenseGroupBodySchema,
  createExpenseLineItemBodySchema,
  expenseCategoryDetailResponseSchema,
  expenseCategoryListResponseSchema,
  expenseGroupDetailResponseSchema,
  expenseGroupListResponseSchema,
  expenseLineItemDetailResponseSchema,
  expenseLineItemListResponseSchema,
  expenseLineItemPeriodDetailResponseSchema,
  expenseLineItemPeriodListResponseSchema,
  listExpenseCategoriesQuerySchema,
  listExpenseGroupsQuerySchema,
  listExpenseLineItemsQuerySchema,
  periodKeySchema,
  updateExpenseCategoryBodySchema,
  updateExpenseGroupBodySchema,
  updateExpenseLineItemBodySchema,
  upsertExpenseLineItemPeriodBodySchema,
} from "./expense.schema";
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
} from "./expense.controller";

export const expenseRouter = Router();
expenseRouter.use(requireAuth, staffOnly);


// Groups
expenseRouter.get(
  "/expense-groups",
  validate({ query: listExpenseGroupsQuerySchema }),
  listGroupsHandler,
);
expenseRouter.post(
  "/expense-groups",
  accountantOnly,
  validate({ body: createExpenseGroupBodySchema }),
  createGroupHandler,
);
expenseRouter.get("/expense-groups/:id", validate({ params: uuidParamSchema }), getGroupHandler);
expenseRouter.patch(
  "/expense-groups/:id",
  accountantOnly,
  validate({ params: uuidParamSchema, body: updateExpenseGroupBodySchema }),
  updateGroupHandler,
);
expenseRouter.delete(
  "/expense-groups/:id",
  accountantOnly,
  validate({ params: uuidParamSchema }),
  deleteGroupHandler,
);

// Categories
expenseRouter.get(
  "/expense-categories",
  validate({ query: listExpenseCategoriesQuerySchema }),
  listCategoriesHandler,
);
expenseRouter.post(
  "/expense-categories",
  accountantOnly,
  validate({ body: createExpenseCategoryBodySchema }),
  createCategoryHandler,
);
expenseRouter.get(
  "/expense-categories/:id",
  validate({ params: uuidParamSchema }),
  getCategoryHandler,
);
expenseRouter.patch(
  "/expense-categories/:id",
  accountantOnly,
  validate({ params: uuidParamSchema, body: updateExpenseCategoryBodySchema }),
  updateCategoryHandler,
);
expenseRouter.delete(
  "/expense-categories/:id",
  accountantOnly,
  validate({ params: uuidParamSchema }),
  deleteCategoryHandler,
);

// Line items
expenseRouter.get(
  "/expense-line-items",
  validate({ query: listExpenseLineItemsQuerySchema }),
  listLineItemsHandler,
);
expenseRouter.post(
  "/expense-line-items",
  accountantOnly,
  validate({ body: createExpenseLineItemBodySchema }),
  createLineItemHandler,
);
expenseRouter.get(
  "/expense-line-items/:id",
  validate({ params: uuidParamSchema }),
  getLineItemHandler,
);
expenseRouter.patch(
  "/expense-line-items/:id",
  accountantOnly,
  validate({ params: uuidParamSchema, body: updateExpenseLineItemBodySchema }),
  updateLineItemHandler,
);
expenseRouter.delete(
  "/expense-line-items/:id",
  accountantOnly,
  validate({ params: uuidParamSchema }),
  deleteLineItemHandler,
);

// Periods
expenseRouter.get(
  "/expense-line-items/:lineItemId/periods",
  validate({ params: z.object({ lineItemId: z.string().uuid() }) }),
  listPeriodsHandler,
);
expenseRouter.put(
  "/expense-line-items/:lineItemId/periods",
  accountantOnly,
  validate({
    params: z.object({ lineItemId: z.string().uuid() }),
    body: upsertExpenseLineItemPeriodBodySchema,
  }),
  upsertPeriodHandler,
);
expenseRouter.delete(
  "/expense-line-items/:lineItemId/periods/:periodKey",
  accountantOnly,
  validate({ params: z.object({ lineItemId: z.string().uuid(), periodKey: periodKeySchema }) }),
  deletePeriodHandler,
);

// --- OpenAPI ---------------------------------------------------------------

const security = [{ [bearerAuth.name]: [] }];
const idParam = z.object({ id: z.string().uuid() });

registry.registerPath({
  method: "get",
  path: "/expense-groups",
  tags: ["Expense"],
  summary: "List expense groups for a budget",
  security,
  request: { query: listExpenseGroupsQuerySchema },
  responses: { 200: jsonResponse(expenseGroupListResponseSchema, "Expense groups"), ...errorResponses },
});
registry.registerPath({
  method: "post",
  path: "/expense-groups",
  tags: ["Expense"],
  summary: "Create an expense group under a budget",
  security,
  request: { body: { content: { "application/json": { schema: createExpenseGroupBodySchema } } } },
  responses: { 201: jsonResponse(expenseGroupDetailResponseSchema, "Group created"), ...errorResponses },
});
registry.registerPath({
  method: "get",
  path: "/expense-groups/{id}",
  tags: ["Expense"],
  summary: "Get an expense group by id",
  security,
  request: { params: idParam },
  responses: { 200: jsonResponse(expenseGroupDetailResponseSchema, "Group detail"), ...errorResponses },
});
registry.registerPath({
  method: "patch",
  path: "/expense-groups/{id}",
  tags: ["Expense"],
  summary: "Update an expense group",
  security,
  request: {
    params: idParam,
    body: { content: { "application/json": { schema: updateExpenseGroupBodySchema } } },
  },
  responses: { 200: jsonResponse(expenseGroupDetailResponseSchema, "Group updated"), ...errorResponses },
});
registry.registerPath({
  method: "delete",
  path: "/expense-groups/{id}",
  tags: ["Expense"],
  summary: "Delete an expense group (must have no categories)",
  security,
  request: { params: idParam },
  responses: { 204: { description: "Group deleted" }, ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/expense-categories",
  tags: ["Expense"],
  summary: "List expense categories for a group",
  security,
  request: { query: listExpenseCategoriesQuerySchema },
  responses: {
    200: jsonResponse(expenseCategoryListResponseSchema, "Expense categories"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "post",
  path: "/expense-categories",
  tags: ["Expense"],
  summary: "Create an expense category under a group",
  security,
  request: { body: { content: { "application/json": { schema: createExpenseCategoryBodySchema } } } },
  responses: {
    201: jsonResponse(expenseCategoryDetailResponseSchema, "Category created"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "get",
  path: "/expense-categories/{id}",
  tags: ["Expense"],
  summary: "Get an expense category by id",
  security,
  request: { params: idParam },
  responses: {
    200: jsonResponse(expenseCategoryDetailResponseSchema, "Category detail"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "patch",
  path: "/expense-categories/{id}",
  tags: ["Expense"],
  summary: "Update an expense category",
  security,
  request: {
    params: idParam,
    body: { content: { "application/json": { schema: updateExpenseCategoryBodySchema } } },
  },
  responses: {
    200: jsonResponse(expenseCategoryDetailResponseSchema, "Category updated"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "delete",
  path: "/expense-categories/{id}",
  tags: ["Expense"],
  summary: "Delete an expense category (must have no line items)",
  security,
  request: { params: idParam },
  responses: { 204: { description: "Category deleted" }, ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/expense-line-items",
  tags: ["Expense"],
  summary: "List expense line items for a category",
  security,
  request: { query: listExpenseLineItemsQuerySchema },
  responses: {
    200: jsonResponse(expenseLineItemListResponseSchema, "Expense line items"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "post",
  path: "/expense-line-items",
  tags: ["Expense"],
  summary: "Create an expense line item under a category",
  security,
  request: { body: { content: { "application/json": { schema: createExpenseLineItemBodySchema } } } },
  responses: {
    201: jsonResponse(expenseLineItemDetailResponseSchema, "Line item created"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "get",
  path: "/expense-line-items/{id}",
  tags: ["Expense"],
  summary: "Get an expense line item by id",
  security,
  request: { params: idParam },
  responses: {
    200: jsonResponse(expenseLineItemDetailResponseSchema, "Line item detail"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "patch",
  path: "/expense-line-items/{id}",
  tags: ["Expense"],
  summary: "Update an expense line item",
  security,
  request: {
    params: idParam,
    body: { content: { "application/json": { schema: updateExpenseLineItemBodySchema } } },
  },
  responses: {
    200: jsonResponse(expenseLineItemDetailResponseSchema, "Line item updated"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "delete",
  path: "/expense-line-items/{id}",
  tags: ["Expense"],
  summary: "Delete an expense line item",
  security,
  request: { params: idParam },
  responses: { 204: { description: "Line item deleted" }, ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/expense-line-items/{lineItemId}/periods",
  tags: ["Expense"],
  summary: "List the approved/actual/revised/proposed figures for a line item",
  security,
  request: { params: z.object({ lineItemId: z.string().uuid() }) },
  responses: {
    200: jsonResponse(expenseLineItemPeriodListResponseSchema, "Line item periods"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "put",
  path: "/expense-line-items/{lineItemId}/periods",
  tags: ["Expense"],
  summary: "Create or update a single period figure for a line item (upsert by periodKey)",
  security,
  request: {
    params: z.object({ lineItemId: z.string().uuid() }),
    body: { content: { "application/json": { schema: upsertExpenseLineItemPeriodBodySchema } } },
  },
  responses: {
    200: jsonResponse(expenseLineItemPeriodDetailResponseSchema, "Period upserted"),
    ...errorResponses,
  },
});
registry.registerPath({
  method: "delete",
  path: "/expense-line-items/{lineItemId}/periods/{periodKey}",
  tags: ["Expense"],
  summary: "Delete a specific period figure from a line item",
  security,
  request: { params: z.object({ lineItemId: z.string().uuid(), periodKey: periodKeySchema }) },
  responses: { 204: { description: "Period deleted" }, ...errorResponses },
});
