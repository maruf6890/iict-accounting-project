import { ApiError } from "@/utils/ApiError";
import { hashPassword } from "@/utils/password";
import { deleteStoredFile, saveImage, type UploadKind } from "@/utils/file-storage";
import { query } from "@/config/db";
import { revokeAllUserSessions } from "@/modules/auth/auth.repository";
import type { AccessTokenPayload } from "@/utils/jwt";
import * as userRepo from "./user.repository";
import type { CreateUserBody, ListUsersQuery, UpdateUserBody } from "./user.schema";

/** The signed-in user performing an admin action. */
export type Actor = Pick<AccessTokenPayload, "sub" | "role">;

async function validPermissionCodes(codes: string[]): Promise<string[]> {
  if (codes.length === 0) return [];
  const res = await query<{ code: string }>(
    `SELECT code FROM permissions WHERE code = ANY($1::text[])`,
    [codes],
  );
  return res.rows.map((r) => r.code);
}

async function assertValidPermissionCodes(codes: string[]): Promise<string[]> {
  const valid = await validPermissionCodes(codes);
  const invalid = codes.filter((c) => !valid.includes(c));
  if (invalid.length > 0) {
    throw ApiError.badRequest("Unknown permission code(s)", [
      { field: "permissionCodes", message: `Unknown codes: ${invalid.join(", ")}` },
    ]);
  }
  return valid;
}

export function toUserDto(user: userRepo.UserRow, permissions: string[]) {
  return {
    id: user.id,
    firstName: user.first_name,
    lastName: user.last_name,
    jobTitle: user.job_title,
    email: user.email,
    phone: user.phone,
    role: user.role as CreateUserBody["role"],
    isActive: user.is_active,
    profilePhotoUrl: user.profile_photo_url,
    signatureUrl: user.signature_url,
    permissions,
    createdAt: user.created_at.toISOString(),
    updatedAt: user.updated_at.toISOString(),
  };
}

async function requireUser(id: string) {
  const user = await userRepo.findById(id);
  if (!user) throw ApiError.notFound("User not found");
  return user;
}

async function assertEmailFree(email: string, ownId?: string) {
  const existing = await userRepo.findByEmail(email);
  if (existing && existing.id !== ownId) {
    throw ApiError.conflict("A user with this email already exists", [
      { field: "email", message: "Email already in use" },
    ]);
  }
}

/** Only directors can hand out or take away the director role. */
function assertCanAssignRole(actor: Actor, fromRole: string | null, toRole: string) {
  if ((toRole === "director" || fromRole === "director") && actor.role !== "director") {
    throw ApiError.forbidden("Only a director can grant or remove the director role");
  }
}

/** Keeps at least one active director, so nobody can lock everyone out. */
async function assertNotLastDirector(user: userRepo.UserRow) {
  if (user.role === "director" && user.is_active && (await userRepo.countActiveDirectors()) <= 1) {
    throw ApiError.conflict("This is the last active director", [
      { field: "role", message: "Make someone else a director first" },
    ]);
  }
}

export async function listUsers(filters: ListUsersQuery) {
  const { rows, total } = await userRepo.listUsers(filters);
  const permissions = await userRepo.getPermissionCodesForUsers(rows.map((r) => r.id));
  return {
    data: rows.map((row) => toUserDto(row, permissions.get(row.id) ?? [])),
    meta: {
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / filters.pageSize)),
    },
  };
}

export async function getUser(id: string) {
  const user = await requireUser(id);
  return toUserDto(user, await userRepo.getPermissionCodes(id));
}

export async function createUser(actor: Actor, body: CreateUserBody) {
  await assertEmailFree(body.email);
  assertCanAssignRole(actor, null, body.role);
  const validCodes = await assertValidPermissionCodes(body.permissionCodes);

  const user = await userRepo.insertUser({
    firstName: body.firstName,
    lastName: body.lastName,
    jobTitle: body.jobTitle,
    email: body.email,
    phone: body.phone,
    passwordHash: await hashPassword(body.password),
    role: body.role,
    permissionCodes: validCodes,
  });

  return toUserDto(user, validCodes);
}

export async function updateUser(actor: Actor, id: string, body: UpdateUserBody) {
  const existing = await requireUser(id);
  const isSelf = actor.sub === id;

  if (body.email && body.email !== existing.email) await assertEmailFree(body.email, id);

  if (body.role && body.role !== existing.role) {
    if (isSelf) throw ApiError.forbidden("You can't change your own role");
    assertCanAssignRole(actor, existing.role, body.role);
    await assertNotLastDirector(existing);
  }

  if (body.isActive === false && existing.is_active) {
    if (isSelf) throw ApiError.forbidden("You can't deactivate your own account");
    await assertNotLastDirector(existing);
  }
  if (existing.role === "director" && actor.role !== "director" && !isSelf) {
    throw ApiError.forbidden("Only a director can edit another director");
  }

  const updated = await userRepo.updateUser(id, {
    email: body.email,
    passwordHash: body.password ? await hashPassword(body.password) : undefined,
    firstName: body.firstName,
    lastName: body.lastName,
    jobTitle: body.jobTitle,
    phone: body.phone,
    role: body.role,
    isActive: body.isActive,
  });
  if (!updated) throw ApiError.notFound("User not found");

  // A new password or a deactivation ends every existing session.
  if (body.password || body.isActive === false) await revokeAllUserSessions(id);

  return toUserDto(updated, await userRepo.getPermissionCodes(id));
}

export async function setUserPermissions(actor: Actor, id: string, permissionCodes: string[]) {
  const existing = await requireUser(id);
  if (actor.sub === id) throw ApiError.forbidden("You can't change your own permissions");
  if (existing.role === "director" && actor.role !== "director") {
    throw ApiError.forbidden("Only a director can edit another director");
  }

  const validCodes = await assertValidPermissionCodes(permissionCodes);
  await userRepo.setPermissions(id, validCodes);
  return toUserDto(existing, validCodes);
}

export async function deactivateUser(actor: Actor, id: string): Promise<void> {
  const existing = await requireUser(id);
  if (actor.sub === id) throw ApiError.forbidden("You can't deactivate your own account");
  if (existing.role === "director" && actor.role !== "director") {
    throw ApiError.forbidden("Only a director can deactivate another director");
  }
  await assertNotLastDirector(existing);
  await userRepo.softDeactivate(id);
  await revokeAllUserSessions(id);
}

// --- Profile photo and signature (shared by the admin and self-service endpoints) ---

const IMAGE_COLUMN: Record<UploadKind, "profilePhotoUrl" | "signatureUrl"> = {
  "profile-photos": "profilePhotoUrl",
  signatures: "signatureUrl",
};

function currentImage(user: userRepo.UserRow, kind: UploadKind) {
  return kind === "profile-photos" ? user.profile_photo_url : user.signature_url;
}

/** Stores the new image on disk, points the user at it, then removes the old file. */
export async function setUserImage(id: string, kind: UploadKind, data: Buffer) {
  const existing = await requireUser(id);
  const publicPath = await saveImage(kind, data);
  let updated: userRepo.UserRow | null;
  try {
    updated = await userRepo.updateUser(id, { [IMAGE_COLUMN[kind]]: publicPath });
  } catch (err) {
    await deleteStoredFile(publicPath);
    throw err;
  }
  await deleteStoredFile(currentImage(existing, kind));
  return toUserDto(updated as userRepo.UserRow, await userRepo.getPermissionCodes(id));
}

export async function removeUserImage(id: string, kind: UploadKind) {
  const existing = await requireUser(id);
  const updated = await userRepo.updateUser(id, { [IMAGE_COLUMN[kind]]: null });
  await deleteStoredFile(currentImage(existing, kind));
  return toUserDto(updated as userRepo.UserRow, await userRepo.getPermissionCodes(id));
}
