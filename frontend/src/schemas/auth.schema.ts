import { z } from "zod";

/**
 * Institutional email restriction — uncomment and adjust to lock sign-in
 * to IICT SUST addresses only:
 *
 *   .refine((val) => val.endsWith("@iict.sust.edu"), {
 *     message: "Use your IICT, SUST institutional email address",
 *   })
 */
const emailField = z
  .string()
  .min(1, "Email is required")
  .email("Enter a valid email address");

const passwordField = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Include at least one uppercase letter")
  .regex(/[0-9]/, "Include at least one number");

// ---- Login ----

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

// ---- Forgot password ----

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

// ---- Reset password ----

export const resetPasswordSchema = z
  .object({
    password: passwordField,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

// ---- Email verification (OTP) ----

export const verifyEmailSchema = z.object({
  code: z
    .string()
    .length(6, "Enter the 6-digit code")
    .regex(/^\d{6}$/, "Code must be numeric"),
});

export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>;

// ---- Shared field-error helper ----

/**
 * Runs a zod schema and, on failure, returns a flat { fieldName: message }
 * map — the shape every form component in this module expects for its
 * `errors` state.
 */
export function getFieldErrors<T extends z.ZodTypeAny>(
  schema: T,
  values: unknown
): { success: true; data: z.infer<T> } | { success: false; errors: Record<string, string> } {
  const result = schema.safeParse(values);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0]?.toString() ?? "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return { success: false, errors };
}
