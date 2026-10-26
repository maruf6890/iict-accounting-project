import { Router } from "express";
import rateLimit from "express-rate-limit";
import { validate } from "@/middleware/validate";
import { requireAuth } from "@/middleware/auth";
import { registry, bearerAuth, errorResponses, imageRequestBody, jsonResponse } from "@/openapi/registry";
import { imageUploadBody, type UploadKind } from "@/utils/file-storage";
import {
  activityQuerySchema,
  activityResponseSchema,
  changePasswordBodySchema,
  updateMeBodySchema,
  loginBodySchema,
  loginResponseSchema,
  logoutBodySchema,
  meResponseSchema,
  refreshBodySchema,
  refreshResponseSchema,
} from "./auth.schema";
import {
  changePasswordHandler,
  loginHandler,
  logoutHandler,
  meHandler,
  myActivityHandler,
  refreshHandler,
  removeMyImageHandler,
  updateMeHandler,
  uploadMyImageHandler,
} from "./auth.controller";

export const authRouter = Router();

// Slow down brute-force attempts against login specifically.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { code: "RATE_LIMITED", message: "Too many login attempts" } },
});

authRouter.post("/login", loginLimiter, validate({ body: loginBodySchema }), loginHandler);
authRouter.post("/refresh", validate({ body: refreshBodySchema }), refreshHandler);
authRouter.post("/logout", validate({ body: logoutBodySchema }), logoutHandler);
authRouter.get("/me", requireAuth, meHandler);
authRouter.patch("/me", requireAuth, validate({ body: updateMeBodySchema }), updateMeHandler);
authRouter.get("/me/activity", requireAuth, validate({ query: activityQuerySchema }), myActivityHandler);

const MY_IMAGE_ROUTES: { segment: string; kind: UploadKind; label: string }[] = [
  { segment: "photo", kind: "profile-photos", label: "profile photo" },
  { segment: "signature", kind: "signatures", label: "signature" },
];
for (const { segment, kind } of MY_IMAGE_ROUTES) {
  authRouter.put(`/me/${segment}`, requireAuth, ...imageUploadBody, uploadMyImageHandler(kind));
  authRouter.delete(`/me/${segment}`, requireAuth, removeMyImageHandler(kind));
}
authRouter.post(
  "/change-password",
  requireAuth,
  validate({ body: changePasswordBodySchema }),
  changePasswordHandler,
);

registry.registerPath({
  method: "post",
  path: "/auth/login",
  tags: ["Auth"],
  summary: "Log in with email + password",
  request: { body: { content: { "application/json": { schema: loginBodySchema } } } },
  responses: {
    200: jsonResponse(loginResponseSchema, "Login successful"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "post",
  path: "/auth/refresh",
  tags: ["Auth"],
  summary: "Exchange a refresh token for a new access/refresh token pair",
  request: { body: { content: { "application/json": { schema: refreshBodySchema } } } },
  responses: {
    200: jsonResponse(refreshResponseSchema, "New tokens issued"),
    ...errorResponses,
  },
});

registry.registerPath({
  method: "post",
  path: "/auth/logout",
  tags: ["Auth"],
  summary: "Revoke a refresh token / session",
  request: { body: { content: { "application/json": { schema: logoutBodySchema } } } },
  responses: { 204: { description: "Logged out" }, ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/auth/me",
  tags: ["Auth"],
  summary: "Get the currently authenticated user",
  security: [{ [bearerAuth.name]: [] }],
  responses: { 200: jsonResponse(meResponseSchema, "Current user"), ...errorResponses },
});

registry.registerPath({
  method: "post",
  path: "/auth/change-password",
  tags: ["Auth"],
  summary: "Change the current user's password",
  security: [{ [bearerAuth.name]: [] }],
  request: { body: { content: { "application/json": { schema: changePasswordBodySchema } } } },
  responses: { 204: { description: "Password changed" }, ...errorResponses },
});

registry.registerPath({
  method: "patch",
  path: "/auth/me",
  tags: ["Auth"],
  summary: "Update your own name and phone",
  security: [{ [bearerAuth.name]: [] }],
  request: { body: { content: { "application/json": { schema: updateMeBodySchema } } } },
  responses: { 200: jsonResponse(meResponseSchema, "Updated profile"), ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/auth/me/activity",
  tags: ["Auth"],
  summary: "Your recent account activity",
  security: [{ [bearerAuth.name]: [] }],
  request: { query: activityQuerySchema },
  responses: { 200: jsonResponse(activityResponseSchema, "Recent activity"), ...errorResponses },
});

for (const { segment, label } of MY_IMAGE_ROUTES) {
  registry.registerPath({
    method: "put",
    path: `/auth/me/${segment}`,
    tags: ["Auth"],
    summary: `Upload your ${label} (stored on the server's disk)`,
    security: [{ [bearerAuth.name]: [] }],
    request: { body: imageRequestBody },
    responses: { 200: jsonResponse(meResponseSchema, `${label} saved`), ...errorResponses },
  });
  registry.registerPath({
    method: "delete",
    path: `/auth/me/${segment}`,
    tags: ["Auth"],
    summary: `Remove your ${label}`,
    security: [{ [bearerAuth.name]: [] }],
    responses: { 200: jsonResponse(meResponseSchema, `${label} removed`), ...errorResponses },
  });
}
