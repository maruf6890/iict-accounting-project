import { Router } from "express";
import { z } from "zod";
import { validate, uuidParamSchema } from "@/middleware/validate";
import { requireAuth, accountantOnly, directorOnly } from "@/middleware/auth";
import { registry, bearerAuth, errorResponses, jsonResponse } from "@/openapi/registry";
import {
  budgetDetailResponseSchema,
  budgetListResponseSchema,
  budgetSummaryResponseSchema,
  createBudgetBodySchema,
  duplicateBudgetBodySchema,
  listBudgetsQuerySchema,
  rejectBudgetBodySchema,
  updateBudgetBodySchema,
} from "./budget.schema";
import {
  approveBudgetHandler,
  archiveBudgetHandler,
  createBudgetHandler,
  deleteBudgetHandler,
  duplicateBudgetHandler,
  getBudgetHandler,
  getBudgetSummaryHandler,
  listBudgetsHandler,
  rejectBudgetHandler,
  reviseBudgetHandler,
  submitBudgetHandler,
  updateBudgetHandler,
} from "./budget.controller";

import { asyncHandler } from "@/utils/asyncHandler";
import { ApiError } from "@/utils/ApiError";
import {
  budgetStructureResponseSchema,
  expenseSectionBodySchema,
  incomeSectionBodySchema,
  type ExpenseSectionBody,
  type IncomeSectionBody,
} from "./budget-structure.schema";
import * as structureService from "./budget-structure.service";

export const budgetRouter = Router();

budgetRouter.use(requireAuth);

budgetRouter.get("/", validate({ query: listBudgetsQuerySchema }), listBudgetsHandler);
budgetRouter.get("/:id", validate({ params: uuidParamSchema }), getBudgetHandler);
budgetRouter.get(
  "/:id/summary",
  validate({ params: uuidParamSchema }),
  getBudgetSummaryHandler,
);

budgetRouter.post(
  "/",
  accountantOnly,
  validate({ body: createBudgetBodySchema }),
  createBudgetHandler,
);
budgetRouter.patch(
  "/:id",
  accountantOnly,
  validate({ params: uuidParamSchema, body: updateBudgetBodySchema }),
  updateBudgetHandler,
);
budgetRouter.delete(
  "/:id",
  accountantOnly,
  validate({ params: uuidParamSchema }),
  deleteBudgetHandler,
);

budgetRouter.post(
  "/:id/duplicate",
  accountantOnly,
  validate({ params: uuidParamSchema, body: duplicateBudgetBodySchema }),
  duplicateBudgetHandler,
);

budgetRouter.post(
  "/:id/submit",
  accountantOnly,
  validate({ params: uuidParamSchema }),
  submitBudgetHandler,
);
budgetRouter.post(
  "/:id/approve",
  directorOnly,
  validate({ params: uuidParamSchema }),
  approveBudgetHandler,
);
budgetRouter.post(
  "/:id/reject",
  directorOnly,
  validate({ params: uuidParamSchema, body: rejectBudgetBodySchema }),
  rejectBudgetHandler,
);
budgetRouter.post(
  "/:id/revise",
  accountantOnly,
  validate({ params: uuidParamSchema }),
  reviseBudgetHandler,
);
budgetRouter.post(
  "/:id/archive",
  accountantOnly,
  validate({ params: uuidParamSchema }),
  archiveBudgetHandler,
);

// Whole income/expense tree for the budget forms and detail page.
budgetRouter.get(
  "/:id/structure",
  validate({ params: uuidParamSchema }),
  asyncHandler(async (req, res) => {
    res.json({ success: true, data: await structureService.getBudgetStructure(req.params.id, { id: req.user!.sub, role: req.user!.role }) });
  }),
);
budgetRouter.put(
  "/:id/income",
  accountantOnly,
  validate({ params: uuidParamSchema, body: incomeSectionBodySchema }),
  asyncHandler(async (req, res) => {
    if (!req.user) throw ApiError.unauthorized();
    const data = await structureService.replaceIncomeSection(req.params.id, req.body as IncomeSectionBody, req.user.sub);
    res.json({ success: true, data });
  }),
);
budgetRouter.put(
  "/:id/expense",
  accountantOnly,
  validate({ params: uuidParamSchema, body: expenseSectionBodySchema }),
  asyncHandler(async (req, res) => {
    if (!req.user) throw ApiError.unauthorized();
    const data = await structureService.replaceExpenseSection(req.params.id, req.body as ExpenseSectionBody, req.user.sub);
    res.json({ success: true, data });
  }),
);

const security = [{ [bearerAuth.name]: [] }];
const idParam = z.object({ id: z.string().uuid() });

registry.registerPath({
  method: "get",
  path: "/budgets",
  tags: ["Budgets"],
  summary: "List budgets (paginated, filterable)",
  security,
  request: { query: listBudgetsQuerySchema },
  responses: { 200: jsonResponse(budgetListResponseSchema, "Paginated budget list"), ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/budgets/{id}",
  tags: ["Budgets"],
  summary: "Get a budget by id",
  security,
  request: { params: idParam },
  responses: { 200: jsonResponse(budgetDetailResponseSchema, "Budget detail"), ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/budgets/{id}/summary",
  tags: ["Budgets"],
  summary: "Get income/expense/net totals for a budget, grouped by period (approved/actual/revised/proposed)",
  security,
  request: { params: idParam },
  responses: { 200: jsonResponse(budgetSummaryResponseSchema, "Budget totals by period"), ...errorResponses },
});

registry.registerPath({
  method: "post",
  path: "/budgets",
  tags: ["Budgets"],
  summary: "Create a new budget (starts as DRAFT)",
  security,
  request: { body: { content: { "application/json": { schema: createBudgetBodySchema } } } },
  responses: { 201: jsonResponse(budgetDetailResponseSchema, "Budget created"), ...errorResponses },
});

registry.registerPath({
  method: "patch",
  path: "/budgets/{id}",
  tags: ["Budgets"],
  summary: "Update a DRAFT budget's core fields",
  security,
  request: {
    params: idParam,
    body: { content: { "application/json": { schema: updateBudgetBodySchema } } },
  },
  responses: { 200: jsonResponse(budgetDetailResponseSchema, "Budget updated"), ...errorResponses },
});

registry.registerPath({
  method: "delete",
  path: "/budgets/{id}",
  tags: ["Budgets"],
  summary: "Soft-delete a DRAFT budget",
  security,
  request: { params: idParam },
  responses: { 204: { description: "Budget deleted" }, ...errorResponses },
});

registry.registerPath({
  method: "post",
  path: "/budgets/{id}/duplicate",
  tags: ["Budgets"],
  summary: "Copy a budget and its whole income/expense tree into a new DRAFT owned by you",
  security,
  request: {
    params: idParam,
    body: { content: { "application/json": { schema: duplicateBudgetBodySchema } } },
  },
  responses: { 201: jsonResponse(budgetDetailResponseSchema, "The new draft"), ...errorResponses },
});

registry.registerPath({
  method: "post",
  path: "/budgets/{id}/submit",
  tags: ["Budgets"],
  summary: "Submit a DRAFT budget for the director's approval",
  security,
  request: { params: idParam },
  responses: { 200: jsonResponse(budgetDetailResponseSchema, "Budget submitted"), ...errorResponses },
});

registry.registerPath({
  method: "post",
  path: "/budgets/{id}/approve",
  tags: ["Budgets"],
  summary: "Approve a SUBMITTED budget",
  security,
  request: { params: idParam },
  responses: { 200: jsonResponse(budgetDetailResponseSchema, "Budget approved"), ...errorResponses },
});

registry.registerPath({
  method: "post",
  path: "/budgets/{id}/reject",
  tags: ["Budgets"],
  summary: "Reject a SUBMITTED budget",
  security,
  request: {
    params: idParam,
    body: { content: { "application/json": { schema: rejectBudgetBodySchema } } },
  },
  responses: { 200: jsonResponse(budgetDetailResponseSchema, "Budget rejected"), ...errorResponses },
});

registry.registerPath({
  method: "post",
  path: "/budgets/{id}/revise",
  tags: ["Budgets"],
  summary: "Send a REJECTED budget back to DRAFT for edits",
  security,
  request: { params: idParam },
  responses: { 200: jsonResponse(budgetDetailResponseSchema, "Budget back in draft"), ...errorResponses },
});

registry.registerPath({
  method: "post",
  path: "/budgets/{id}/archive",
  tags: ["Budgets"],
  summary: "Archive a budget (terminal state)",
  security,
  request: { params: idParam },
  responses: { 200: jsonResponse(budgetDetailResponseSchema, "Budget archived"), ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/budgets/{id}/structure",
  tags: ["Budgets"],
  summary: "Full income and expense tree (groups › categories › line items › periods)",
  security,
  request: { params: idParam },
  responses: { 200: jsonResponse(budgetStructureResponseSchema, "Budget structure"), ...errorResponses },
});

for (const [section, schema] of [["income", incomeSectionBodySchema], ["expense", expenseSectionBodySchema]] as const) {
  registry.registerPath({
    method: "put",
    path: `/budgets/{id}/${section}`,
    tags: ["Budgets"],
    summary: `Replace the whole ${section} section of a DRAFT budget in one transaction`,
    security,
    request: { params: idParam, body: { content: { "application/json": { schema } } } },
    responses: { 200: jsonResponse(budgetStructureResponseSchema, "Saved structure"), ...errorResponses },
  });
}
