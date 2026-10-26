import { Router } from "express";
import { z } from "zod";
import { validate, uuidParamSchema } from "@/middleware/validate";
import { requireAuth } from "@/middleware/auth";
import { registry, bearerAuth, errorResponses } from "@/openapi/registry";
import { getBudgetPdfHandler } from "./report.controller";

export const reportRouter = Router();
reportRouter.use(requireAuth);

// Same read access as viewing the budget itself — no extra permission needed.
reportRouter.get("/:id/pdf", validate({ params: uuidParamSchema }), getBudgetPdfHandler);

registry.registerPath({
  method: "get",
  path: "/budgets/{id}/pdf",
  tags: ["Budgets"],
  summary: "Download a Bengali-language PDF report of the budget (income, expense, summary)",
  security: [{ [bearerAuth.name]: [] }],
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: {
    200: {
      description: "The generated PDF file",
      content: { "application/pdf": { schema: { type: "string", format: "binary" } } },
    },
    ...errorResponses,
  },
});
