import { z } from "zod";
import { registry } from "@/openapi/registry";

export const loginBodySchema = registry.register(
  "LoginRequest",
  z.object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.string().email("Must be a valid email address"))
      .openapi({ example: "admin@iict.local" }),
    password: z.string().min(1, "Password is required").openapi({ example: "ChangeMe123!" }),
  }),
);
export type LoginBody = z.infer<typeof loginBodySchema>;

export const refreshBodySchema = registry.register(
  "RefreshRequest",
  z.object({
    refreshToken: z.string().min(1, "refreshToken is required"),
  }),
);
export type RefreshBody = z.infer<typeof refreshBodySchema>;

export const logoutBodySchema = registry.register(
  "LogoutRequest",
  z.object({
    refreshToken: z.string().min(1, "refreshToken is required"),
  }),
);
export type LogoutBody = z.infer<typeof logoutBodySchema>;

export const changePasswordBodySchema = registry.register(
  "ChangePasswordRequest",
  z.object({
    currentPassword: z.string().min(1, "currentPassword is required"),
    newPassword: z
      .string()
      .min(8, "newPassword must be at least 8 characters")
      .max(128)
      .regex(/[a-z]/, "newPassword must contain a lowercase letter")
      .regex(/[A-Z]/, "newPassword must contain an uppercase letter")
      .regex(/[0-9]/, "newPassword must contain a digit"),
  }),
);
export type ChangePasswordBody = z.infer<typeof changePasswordBodySchema>;

export const authUserSchema = registry.register(
  "AuthUser",
  z.object({
    id: z.string().uuid(),
    firstName: z.string(),
    lastName: z.string(),
    email: z.string().email(),
    role: z.string(),
    jobTitle: z.string(),
    phone: z.string(),
    profilePhotoUrl: z.string().nullable().openapi({ example: "/uploads/profile-photos/3f2c….png" }),
    signatureUrl: z.string().nullable(),
    permissions: z.array(z.string()),
  }),
);

export const updateMeBodySchema = registry.register(
  "UpdateMeRequest",
  z.object({
    firstName: z.string().trim().min(1).max(100).optional(),
    lastName: z.string().trim().min(1).max(100).optional(),
    phone: z.string().trim().min(6).max(30).optional(),
  }),
);
export type UpdateMeBody = z.infer<typeof updateMeBodySchema>;

export const activityQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const activityResponseSchema = registry.register(
  "ActivityResponse",
  z.object({
    success: z.literal(true),
    data: z.array(
      z.object({ id: z.string(), action: z.string(), detail: z.string().nullable(), createdAt: z.string() }),
    ),
  }),
);

export const authTokensSchema = registry.register(
  "AuthTokens",
  z.object({
    accessToken: z.string(),
    refreshToken: z.string(),
    expiresIn: z.string(),
  }),
);

export const loginResponseSchema = registry.register(
  "LoginResponse",
  z.object({
    success: z.literal(true),
    data: z.object({
      user: authUserSchema,
      tokens: authTokensSchema,
    }),
  }),
);

export const refreshResponseSchema = registry.register(
  "RefreshResponse",
  z.object({
    success: z.literal(true),
    data: authTokensSchema,
  }),
);

export const meResponseSchema = registry.register(
  "MeResponse",
  z.object({
    success: z.literal(true),
    data: authUserSchema,
  }),
);
