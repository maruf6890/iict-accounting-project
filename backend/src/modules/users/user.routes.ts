import { Router } from "express";
import { validate, uuidParamSchema } from "@/middleware/validate";
import { requireAuth, staffOnly } from "@/middleware/auth";
import { registry, bearerAuth, errorResponses, jsonResponse } from "@/openapi/registry";
import { z } from "zod";
import {
  createUserBodySchema,
  listUsersQuerySchema,
  updateUserBodySchema,
  userDetailResponseSchema,
  userListResponseSchema,
} from "./user.schema";
import {
  createUserHandler,
  deactivateUserHandler,
  getUserHandler,
  listUsersHandler,
  updateUserHandler,
} from "./user.controller";

export const userRouter = Router();

userRouter.use(requireAuth);

userRouter.get(
  "/",
  staffOnly,
  validate({ query: listUsersQuerySchema }),
  listUsersHandler,
);
userRouter.post(
  "/",
  staffOnly,
  validate({ body: createUserBodySchema }),
  createUserHandler,
);
userRouter.get("/:id", staffOnly, validate({ params: uuidParamSchema }), getUserHandler);
userRouter.patch(
  "/:id",
  staffOnly,
  validate({ params: uuidParamSchema, body: updateUserBodySchema }),
  updateUserHandler,
);
userRouter.delete(
  "/:id",
  staffOnly,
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
  method: "delete",
  path: "/users/{id}",
  tags: ["Users"],
  summary: "Deactivate a user (soft delete)",
  security,
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: { 204: { description: "User deactivated" }, ...errorResponses },
});
