import { Router } from "express";
import { z } from "zod";
import { query } from "@/config/db";
import { asyncHandler } from "@/utils/asyncHandler";
import { requireAuth } from "@/middleware/auth";
import { registry, bearerAuth, errorResponses, jsonResponse } from "@/openapi/registry";

export const permissionRouter = Router();

const permissionSchema = registry.register(
  "Permission",
  z.object({
    id: z.number(),
    code: z.string(),
    label: z.string(),
    description: z.string().nullable(),
  }),
);

const permissionListResponseSchema = registry.register(
  "PermissionListResponse",
  z.object({
    success: z.literal(true),
    data: z.array(permissionSchema),
  }),
);

permissionRouter.get(
  "/",
  requireAuth,
  asyncHandler(async (_req, res) => {
    const result = await query(
      "SELECT id, code, label, description FROM permissions ORDER BY id",
    );
    res.status(200).json({ success: true, data: result.rows });
  }),
);

registry.registerPath({
  method: "get",
  path: "/permissions",
  tags: ["Permissions"],
  summary: "List all available permission codes",
  security: [{ [bearerAuth.name]: [] }],
  responses: {
    200: jsonResponse(permissionListResponseSchema, "All permissions"),
    ...errorResponses,
  },
});
