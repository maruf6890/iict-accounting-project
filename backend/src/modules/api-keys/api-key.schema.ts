import { z } from "zod";
import { registry } from "@/openapi/registry";

export const createApiKeyBodySchema = registry.register(
  "CreateApiKeyRequest",
  z.object({
    name: z.string().trim().min(1).max(100).openapi({ example: "University finance system" }),
  }),
);
export type CreateApiKeyBody = z.infer<typeof createApiKeyBodySchema>;

export const apiKeyResponseSchema = registry.register(
  "ApiKey",
  z.object({
    id: z.string().uuid(),
    name: z.string(),
    keyPrefix: z.string().openapi({ example: "iict_3f9a1c" }),
    isActive: z.boolean(),
    createdBy: z.string().nullable(),
    lastUsedAt: z.string().nullable(),
    revokedAt: z.string().nullable(),
    createdAt: z.string(),
  }),
);

export const apiKeyListResponseSchema = registry.register(
  "ApiKeyListResponse",
  z.object({ success: z.literal(true), data: z.array(apiKeyResponseSchema) }),
);

export const apiKeyCreatedResponseSchema = registry.register(
  "ApiKeyCreatedResponse",
  z.object({
    success: z.literal(true),
    data: apiKeyResponseSchema.extend({
      key: z.string().openapi({ description: "The full key. Shown only once." }),
    }),
  }),
);
