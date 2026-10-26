import { v4 as uuidv4 } from "uuid";
import { env } from "@/config/env";
import { ApiError } from "@/utils/ApiError";
import { hashPassword, verifyPassword } from "@/utils/password";
import {
  refreshTokenExpiryDate,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "@/utils/jwt";
import * as authRepo from "./auth.repository";
import * as userRepo from "@/modules/users/user.repository";
import { removeUserImage, setUserImage } from "@/modules/users/user.service";
import type { UploadKind } from "@/utils/file-storage";
import type { UpdateMeBody } from "./auth.schema";

export interface LoginContext {
  ipAddress?: string;
  userAgent?: string;
}

async function buildAuthUser(user: authRepo.UserRecord, permissions: string[]) {
  return {
    id: user.id,
    firstName: user.first_name,
    lastName: user.last_name,
    email: user.email,
    role: user.role,
    jobTitle: user.job_title,
    phone: user.phone,
    profilePhotoUrl: user.profile_photo_url,
    signatureUrl: user.signature_url,
    permissions,
  };
}

async function issueTokens(user: authRepo.UserRecord, permissions: string[], ctx: LoginContext) {
  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
    permissions,
  });

  const sessionId = uuidv4();
  const refreshToken = signRefreshToken({ sub: user.id, sessionId });

  await authRepo.createSession({
    id: sessionId,
    userId: user.id,
    refreshToken,
    expiresAt: refreshTokenExpiryDate(),
    ipAddress: ctx.ipAddress,
    userAgent: ctx.userAgent,
  });

  return {
    accessToken,
    refreshToken,
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  };
}

export async function login(email: string, password: string, ctx: LoginContext) {
  const user = await authRepo.findUserByEmail(email);
  if (!user) {
    throw ApiError.unauthorized("Invalid email or password");
  }
  if (!user.is_active) {
    throw ApiError.forbidden("This account has been deactivated");
  }

  const valid = await verifyPassword(user.password_hash, password);
  if (!valid) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const permissions = await authRepo.getUserPermissionCodes(user.id);
  const tokens = await issueTokens(user, permissions, ctx);
  await authRepo.recordActivity(user.id, "Signed in", ctx.userAgent);

  return { user: await buildAuthUser(user, permissions), tokens };
}

export async function refresh(refreshToken: string, ctx: LoginContext) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw ApiError.unauthorized("Invalid or expired refresh token");
  }

  const session = await authRepo.findActiveSessionByToken(payload.sessionId, refreshToken);
  if (!session || session.revoked_at || session.expires_at < new Date()) {
    throw ApiError.unauthorized("Session is no longer valid");
  }

  const user = await authRepo.findUserById(payload.sub);
  if (!user || !user.is_active) {
    throw ApiError.unauthorized("Account is no longer active");
  }

  // Rotate: revoke the old session and issue a brand new access+refresh pair.
  await authRepo.revokeSession(session.id);
  const permissions = await authRepo.getUserPermissionCodes(user.id);
  return issueTokens(user, permissions, ctx);
}

export async function logout(refreshToken: string): Promise<void> {
  try {
    const payload = verifyRefreshToken(refreshToken);
    await authRepo.revokeSession(payload.sessionId);
  } catch {
    // Already invalid/expired — logout is a no-op in that case.
  }
}

export async function me(userId: string) {
  const user = await authRepo.findUserById(userId);
  if (!user) throw ApiError.notFound("User not found");
  const permissions = await authRepo.getUserPermissionCodes(user.id);
  return buildAuthUser(user, permissions);
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const user = await authRepo.findUserById(userId);
  if (!user) throw ApiError.notFound("User not found");

  const valid = await verifyPassword(user.password_hash, currentPassword);
  if (!valid) throw ApiError.unauthorized("Current password is incorrect");

  const newHash = await hashPassword(newPassword);
  await authRepo.updatePasswordHash(userId, newHash);
  // Force re-login everywhere after a password change.
  await authRepo.revokeAllUserSessions(userId);
  await authRepo.recordActivity(userId, "Changed password");
}

/** Self-service profile edit. Email, role and permissions stay with administrators. */
export async function updateMe(userId: string, body: UpdateMeBody) {
  await userRepo.updateUser(userId, {
    firstName: body.firstName,
    lastName: body.lastName,
    phone: body.phone,
  });
  await authRepo.recordActivity(userId, "Updated profile");
  return me(userId);
}

export async function listMyActivity(userId: string, limit: number) {
  const rows = await authRepo.listActivity(userId, limit);
  return rows.map((r) => ({
    id: r.id,
    action: r.action,
    detail: r.detail,
    createdAt: r.created_at.toISOString(),
  }));
}

const IMAGE_ACTIVITY: Record<UploadKind, string> = {
  "profile-photos": "profile photo",
  signatures: "signature",
};

export async function setMyImage(userId: string, kind: UploadKind, data: Buffer) {
  await setUserImage(userId, kind, data);
  await authRepo.recordActivity(userId, `Updated ${IMAGE_ACTIVITY[kind]}`);
  return me(userId);
}

export async function removeMyImage(userId: string, kind: UploadKind) {
  await removeUserImage(userId, kind);
  await authRepo.recordActivity(userId, `Removed ${IMAGE_ACTIVITY[kind]}`);
  return me(userId);
}
