export type {
  LoginFormValues,
  ForgotPasswordFormValues,
  ResetPasswordFormValues,
  VerifyEmailFormValues,
} from "@/schemas/auth.schema";

export type UserRole = "admin" | "finance_officer" | "department_head" | "viewer";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  department?: string;
  role: UserRole;
  emailVerified: boolean;
}

export interface AuthApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export interface LoginResponseData {
  user: AuthUser;
  token: string;
}

export interface VerifyEmailResponseData {
  user: AuthUser;
}

export interface ResetPasswordTokenPayload {
  token: string;
  email: string;
  expiresAt: string;
}
