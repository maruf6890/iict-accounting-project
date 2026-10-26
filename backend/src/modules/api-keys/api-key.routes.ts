import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { validate, uuidParamSchema } from "@/middleware/validate";
import { requireAuth, requirePermission } from "@/middleware/auth";
import { registry, bearerAuth, errorResponses, jsonResponse } from "@/openapi/registry";
import { asyncHandler } from "@/utils/asyncHandler";
import { ApiError } from "@/utils/ApiError";
import {
  apiKeyCreatedResponseSchema,
  apiKeyListResponseSchema,
  createApiKeyBodySchema,
  type CreateApiKeyBody,
} from "./api-key.schema";
import * as service from "./api-key.service";

export const apiKeyRouter = Router();

// Issuing keys gives another system access to the data, so it sits with user management.
apiKeyRouter.use(requireAuth, requirePermission("manage_user"));

apiKeyRouter.get(
  "/",
  asyncHandler(async (_req: Request, res: Response) => {
    res.status(200).json({ success: true, data: await service.listApiKeys() });
  }),
);

apiKeyRouter.post(
  "/",
  validate({ body: createApiKeyBodySchema }),
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const { name } = req.body as CreateApiKeyBody;
    res.status(201).json({ success: true, data: await service.createApiKey(name, req.user.sub) });
  }),
);

apiKeyRouter.delete(
  "/:id",
  validate({ params: uuidParamSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    await service.revokeApiKey(req.params.id);
    res.status(204).send();
  }),
);

const security = [{ [bearerAuth.name]: [] }];

registry.registerPath({
  method: "get",
  path: "/api-keys",
  tags: ["API Keys"],
  summary: "List API keys issued to external systems",
  security,
  responses: { 200: jsonResponse(apiKeyListResponseSchema, "API keys"), ...errorResponses },
});

registry.registerPath({
  method: "post",
  path: "/api-keys",
  tags: ["API Keys"],
  summary: "Issue a read-only API key (the key is shown once)",
  security,
  request: { body: { content: { "application/json": { schema: createApiKeyBodySchema } } } },
  responses: { 201: jsonResponse(apiKeyCreatedResponseSchema, "API key issued"), ...errorResponses },
});

registry.registerPath({
  method: "delete",
  path: "/api-keys/{id}",
  tags: ["API Keys"],
  summary: "Revoke an API key",
  security,
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: { 204: { description: "API key revoked" }, ...errorResponses },
});
