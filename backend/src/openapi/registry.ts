import { extendZodWithOpenApi, OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

/** Single shared registry that every module contributes schemas/paths to. */
export const registry = new OpenAPIRegistry();

export const bearerAuth = registry.registerComponent("securitySchemes", "bearerAuth", {
  type: "http",
  scheme: "bearer",
  bearerFormat: "JWT",
});

/** Read-only access for external systems (funds, groups, account heads). */
export const apiKeyAuth = registry.registerComponent("securitySchemes", "apiKeyAuth", {
  type: "apiKey",
  in: "header",
  name: "X-API-Key",
});

export const ErrorResponseSchema = registry.register(
  "ErrorResponse",
  z.object({
    success: z.literal(false).openapi({ example: false }),
    error: z.object({
      code: z.string().openapi({ example: "VALIDATION_ERROR" }),
      message: z.string().openapi({ example: "Validation failed" }),
      details: z
        .array(z.object({ field: z.string().optional(), message: z.string() }))
        .optional(),
    }),
  }),
);

export function jsonResponse(schema: z.ZodTypeAny, description: string) {
  return {
    description,
    content: { "application/json": { schema } },
  };
}

export const errorResponses = {
  400: jsonResponse(ErrorResponseSchema, "Validation error"),
  401: jsonResponse(ErrorResponseSchema, "Not authenticated"),
  403: jsonResponse(ErrorResponseSchema, "Not authorized"),
  404: jsonResponse(ErrorResponseSchema, "Not found"),
  409: jsonResponse(ErrorResponseSchema, "Conflict"),
};

/** Request body for endpoints that take a raw image upload. */
export const imageRequestBody = {
  description: "The image file itself (PNG, JPEG or WebP, up to 2 MB), sent as the raw request body",
  content: {
    "image/png": { schema: z.string().openapi({ type: "string", format: "binary" }) },
    "image/jpeg": { schema: z.string().openapi({ type: "string", format: "binary" }) },
    "image/webp": { schema: z.string().openapi({ type: "string", format: "binary" }) },
  },
};
