import { z } from "zod";
import { registry } from "@/openapi/registry";

export const ROLE_VALUES = ["director", "accountant", "guest"] as const;
export const roleSchema = z.enum(ROLE_VALUES);
/** Roles that can be handed out: the single director account is seeded, never created. */
export const assignableRoleSchema = z.enum(["accountant", "guest"]);

const passwordSchema = z
  .string()
  .min(8, "password must be at least 8 characters")
  .max(128)
  .regex(/[a-z]/, "password must contain a lowercase letter")
  .regex(/[A-Z]/, "password must contain an uppercase letter")
  .regex(/[0-9]/, "password must contain a digit");

export const createUserBodySchema = registry.register(
  "CreateUserRequest",
  z.object({
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    jobTitle: z.string().min(1).max(150),
    email: z.string().trim().toLowerCase().pipe(z.string().email()),
    phone: z.string().min(6).max(30),
    password: passwordSchema,
    role: assignableRoleSchema,
  }),
);
export type CreateUserBody = z.infer<typeof createUserBodySchema>;

export const updateUserBodySchema = registry.register(
  "UpdateUserRequest",
  z.object({
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    jobTitle: z.string().min(1).max(150).optional(),
    email: z.string().trim().toLowerCase().pipe(z.string().email()).optional(),
    phone: z.string().min(6).max(30).optional(),
    role: assignableRoleSchema.optional(),
    isActive: z.boolean().optional(),
    password: passwordSchema.optional().openapi({
      description: "Sets a new password for the user and signs them out everywhere",
    }),
  }),
);
export type UpdateUserBody = z.infer<typeof updateUserBodySchema>;

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  role: roleSchema.optional(),
  search: z.string().trim().min(1).max(200).optional(),
  isActive: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
});
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;

export const userResponseSchema = registry.register(
  "UserResponse",
  z.object({
    id: z.string().uuid(),
    firstName: z.string(),
    lastName: z.string(),
    jobTitle: z.string(),
    email: z.string().email(),
    phone: z.string(),
    role: roleSchema,
    isActive: z.boolean(),
    profilePhotoUrl: z.string().nullable(),
    signatureUrl: z.string().nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
);

export const userListResponseSchema = registry.register(
  "UserListResponse",
  z.object({
    success: z.literal(true),
    data: z.array(userResponseSchema),
    meta: z.object({
      page: z.number(),
      pageSize: z.number(),
      total: z.number(),
      totalPages: z.number(),
    }),
  }),
);

export const userDetailResponseSchema = registry.register(
  "UserDetailResponse",
  z.object({
    success: z.literal(true),
    data: userResponseSchema,
  }),
);
