import { Router } from "express";
import { validate, uuidParamSchema } from "@/middleware/validate";
import { requireAuth, requirePermission } from "@/middleware/auth";
import { registry, bearerAuth, errorResponses, imageRequestBody, jsonResponse } from "@/openapi/registry";
import { imageUploadBody, type UploadKind } from "@/utils/file-storage";
import { z } from "zod";
import {
  createUserBodySchema,
  listUsersQuerySchema,
  setUserPermissionsBodySchema,
  updateUserBodySchema,
  userDetailResponseSchema,
  userListResponseSchema,
} from "./user.schema";
import {
  createUserHandler,
  deactivateUserHandler,
  getUserHandler,
  listUsersHandler,
  removeUserImageHandler,
  setUserPermissionsHandler,
  updateUserHandler,
  uploadUserImageHandler,
} from "./user.controller";

export const userRouter = Router();

userRouter.use(requireAuth);

userRouter.get(
  "/",
  requirePermission("manage_user"),
  validate({ query: listUsersQuerySchema }),
  listUsersHandler,
);
userRouter.post(
  "/",
  requirePermission("manage_user"),
  validate({ body: createUserBodySchema }),
  createUserHandler,
);
userRouter.get("/:id", requirePermission("manage_user"), validate({ params: uuidParamSchema }), getUserHandler);
userRouter.patch(
  "/:id",
  requirePermission("manage_user"),
  validate({ params: uuidParamSchema, body: updateUserBodySchema }),
  updateUserHandler,
);
userRouter.put(
  "/:id/permissions",
  requirePermission("manage_user"),
  validate({ params: uuidParamSchema, body: setUserPermissionsBodySchema }),
  setUserPermissionsHandler,
);
userRouter.delete(
  "/:id",
  requirePermission("manage_user"),
  validate({ params: uuidParamSchema }),
  deactivateUserHandler,
);

const security = [{ [bearerAuth.name]: [] }];

registry.registerPath({
  method: "get",
  path: "/users",
  tags: ["Users"],
  summary: "List users (paginated, filterable)",
  security,
  request: { query: listUsersQuerySchema },
  responses: { 200: jsonResponse(userListResponseSchema, "Paginated user list"), ...errorResponses },
});

registry.registerPath({
  method: "post",
  path: "/users",
  tags: ["Users"],
  summary: "Create a new user",
  security,
  request: { body: { content: { "application/json": { schema: createUserBodySchema } } } },
  responses: { 201: jsonResponse(userDetailResponseSchema, "User created"), ...errorResponses },
});

registry.registerPath({
  method: "get",
  path: "/users/{id}",
  tags: ["Users"],
  summary: "Get a user by id",
  security,
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: { 200: jsonResponse(userDetailResponseSchema, "User detail"), ...errorResponses },
});

registry.registerPath({
  method: "patch",
  path: "/users/{id}",
  tags: ["Users"],
  summary: "Update a user's profile fields",
  security,
  request: {
    params: z.object({ id: z.string().uuid() }),
    body: { content: { "application/json": { schema: updateUserBodySchema } } },
  },
  responses: { 200: jsonResponse(userDetailResponseSchema, "User updated"), ...errorResponses },
});

registry.registerPath({
  method: "put",
  path: "/users/{id}/permissions",
  tags: ["Users"],
  summary: "Replace a user's permission set",
  security,
  request: {
    params: z.object({ id: z.string().uuid() }),
    body: { content: { "application/json": { schema: setUserPermissionsBodySchema } } },
  },
  responses: { 200: jsonResponse(userDetailResponseSchema, "Permissions updated"), ...errorResponses },
});

registry.registerPath({
  method: "delete",
  path: "/users/{id}",
  tags: ["Users"],
  summary: "Deactivate a user (soft delete)",
  security,
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: { 204: { description: "User deactivated" }, ...errorResponses },
});

// --- Profile photo and signature, set by an admin ---

const IMAGE_ROUTES: { segment: string; kind: UploadKind; label: string }[] = [
  { segment: "photo", kind: "profile-photos", label: "profile photo" },
  { segment: "signature", kind: "signatures", label: "signature" },
];

for (const { segment, kind, label } of IMAGE_ROUTES) {
  userRouter.put(
    `/:id/${segment}`,
    requirePermission("manage_user"),
    validate({ params: uuidParamSchema }),
    ...imageUploadBody,
    uploadUserImageHandler(kind),
  );
  userRouter.delete(
    `/:id/${segment}`,
    requirePermission("manage_user"),
    validate({ params: uuidParamSchema }),
    removeUserImageHandler(kind),
  );

  registry.registerPath({
    method: "put",
    path: `/users/{id}/${segment}`,
    tags: ["Users"],
    summary: `Upload a user's ${label} (stored on the server's disk)`,
    security,
    request: { params: z.object({ id: z.string().uuid() }), body: imageRequestBody },
    responses: { 200: jsonResponse(userDetailResponseSchema, `${label} saved`), ...errorResponses },
  });
  registry.registerPath({
    method: "delete",
    path: `/users/{id}/${segment}`,
    tags: ["Users"],
    summary: `Remove a user's ${label}`,
    security,
    request: { params: z.object({ id: z.string().uuid() }) },
    responses: { 200: jsonResponse(userDetailResponseSchema, `${label} removed`), ...errorResponses },
  });
}
