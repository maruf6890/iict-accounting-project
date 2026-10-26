import { Router } from "express";
import { z } from "zod";
import { validate } from "@/middleware/validate";
import { requireAuth, requirePermission } from "@/middleware/auth";
import { registry, bearerAuth, errorResponses, jsonResponse } from "@/openapi/registry";
import {
  createPeriodBodySchema,
  listPeriodsQuerySchema,
  periodDetailResponseSchema,
  periodIdParamSchema,
  periodListResponseSchema,
  updatePeriodBodySchema,
} from "./period.schema";
import {
  closePeriodHandler,
  createPeriodHandler,
  deletePeriodHandler,
  getCurrentPeriodHandler,
  getPeriodHandler,
  listPeriodsHandler,
  reopenPeriodHandler,
  updatePeriodHandler,
} from "./period.controller";

export const periodRouter = Router();

periodRouter.use(requireAuth);

// Reads: anyone authenticated.
periodRouter.get("/", validate({ query: listPeriodsQuerySchema }), listPeriodsHandler);
periodRouter.get(
  "/current",
  validate({ query: z.object({ asOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() }) }),
  getCurrentPeriodHandler,
);
periodRouter.get("/:id", validate({ params: periodIdParamSchema }), getPeriodHandler);

// Writes: require budget-editing permission.
periodRouter.post(
  "/",
  requirePermission("edit_budget"),
  validate({ body: createPeriodBodySchema }),
  createPeriodHandler,
);
periodRouter.patch(
  "/:id",
  requirePermission("edit_budget"),
  validate({ params: periodIdParamSchema, body: updatePeriodBodySchema }),
  updatePeriodHandler,
);
periodRouter.post(
  "/:id/close",
  requirePermission("edit_budget"),
  validate({ params: periodIdParamSchema }),
  closePeriodHandler,
);
periodRouter.post(
  "/:id/reopen",
  requirePermission("edit_budget"),
  validate({ params: periodIdParamSchema }),
  reopenPeriodHandler,
);
periodRouter.delete(
  "/:id",
  requirePermission("edit_budget"),
  validate({ params: periodIdParamSchema }),
  deletePeriodHandler,
);

const security = [{ [bearerAuth.name]: [] }];
const idParam = z.object({ id: z.string().regex(/^\d+$/).openapi({ example: "1" }) });

registry.registerPath({
  method: "get",
  path: "/accounting-periods",
  tags: ["Accounting Periods"],
  summary: "List accounting periods (paginated, filterable)",
  security,
  request: { query: listPeriodsQuerySchema },
  responses: {
    200: jsonResponse(periodListResponseSchema, "Paginated period list"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "get",
  path: "/accounting-periods/current",
  tags: ["Accounting Periods"],
  summary: "Get the accounting period covering a given date (defaults to today)",
  security,
  request: { query: z.object({ asOf: z.string().optional().openapi({ example: "2026-09-13" }) }) },
  responses: {
    200: jsonResponse(periodDetailResponseSchema, "The covering period"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "get",
  path: "/accounting-periods/{id}",
  tags: ["Accounting Periods"],
  summary: "Get an accounting period by id",
  security,
  request: { params: idParam },
  responses: {
    200: jsonResponse(periodDetailResponseSchema, "Period detail"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "post",
  path: "/accounting-periods",
  tags: ["Accounting Periods"],
  summary: "Create a new accounting period",
  security,
  request: { body: { content: { "application/json": { schema: createPeriodBodySchema } } } },
  responses: {
    201: jsonResponse(periodDetailResponseSchema, "Period created"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "patch",
  path: "/accounting-periods/{id}",
  tags: ["Accounting Periods"],
  summary: "Update an accounting period's name or date range",
  security,
  request: {
    params: idParam,
    body: { content: { "application/json": { schema: updatePeriodBodySchema } } },
  },
  responses: {
    200: jsonResponse(periodDetailResponseSchema, "Period updated"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "post",
  path: "/accounting-periods/{id}/close",
  tags: ["Accounting Periods"],
  summary: "Close an accounting period (locks its date range from edits)",
  security,
  request: { params: idParam },
  responses: {
    200: jsonResponse(periodDetailResponseSchema, "Period closed"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "post",
  path: "/accounting-periods/{id}/reopen",
  tags: ["Accounting Periods"],
  summary: "Reopen a previously closed accounting period",
  security,
  request: { params: idParam },
  responses: {
    200: jsonResponse(periodDetailResponseSchema, "Period reopened"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "delete",
  path: "/accounting-periods/{id}",
  tags: ["Accounting Periods"],
  summary: "Delete an accounting period (only if not closed)",
  security,
  request: { params: idParam },
  responses: { 204: { description: "Period deleted" }, ...errorResponses },
});
