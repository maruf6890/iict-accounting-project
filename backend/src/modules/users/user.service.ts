import { ApiError } from "@/utils/ApiError";
import { hashPassword } from "@/utils/password";
import { deleteStoredFile, saveImage, type UploadKind } from "@/utils/file-storage";
import { revokeAllUserSessions } from "@/modules/auth/auth.repository";
import type { AccessTokenPayload } from "@/utils/jwt";
import * as userRepo from "./user.repository";
import type { CreateUserBody, ListUsersQuery, UpdateUserBody } from "./user.schema";

/** The signed-in user performing an admin action. */
export type Actor = Pick<AccessTokenPayload, "sub" | "role">;

export function toUserDto(user: userRepo.UserRow) {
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

/** The director account is created by the seed; nobody can create, promote or demote one. */
function assertManageableRole(role: string) {
  if (role === "director") throw ApiError.forbidden("There is only one director account");
}

/** Only the director can touch the director's account, and only to edit their own profile. */
function assertCanManage(actor: Actor, target: userRepo.UserRow) {
  if (target.role === "director" && actor.sub !== target.id) {
    throw ApiError.forbidden("The director's account can't be changed by anyone else");
  }
}

export async function listUsers(filters: ListUsersQuery) {
  const { rows, total } = await userRepo.listUsers(filters);
  return {
    data: rows.map(toUserDto),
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
  return toUserDto(user);
}

export async function createUser(actor: Actor, body: CreateUserBody) {
  await assertEmailFree(body.email);
  assertManageableRole(body.role);

  const user = await userRepo.insertUser({
    firstName: body.firstName,
    lastName: body.lastName,
    jobTitle: body.jobTitle,
    email: body.email,
    phone: body.phone,
    passwordHash: await hashPassword(body.password),
    role: body.role,
  });

  return toUserDto(user);
}

export async function updateUser(actor: Actor, id: string, body: UpdateUserBody) {
  const existing = await requireUser(id);
  const isSelf = actor.sub === id;
  assertCanManage(actor, existing);

  if (body.email && body.email !== existing.email) await assertEmailFree(body.email, id);

  if (body.role && body.role !== existing.role) {
    if (isSelf) throw ApiError.forbidden("You can't change your own role");
    assertManageableRole(body.role);
  }

  if (body.isActive === false && existing.is_active) {
    if (isSelf) throw ApiError.forbidden("You can't deactivate your own account");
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

  return toUserDto(updated);
}

export async function deactivateUser(actor: Actor, id: string): Promise<void> {
  const existing = await requireUser(id);
  if (actor.sub === id) throw ApiError.forbidden("You can't deactivate your own account");
  assertCanManage(actor, existing);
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
  return toUserDto(updated as userRepo.UserRow);
}

export async function removeUserImage(id: string, kind: UploadKind) {
  const existing = await requireUser(id);
  const updated = await userRepo.updateUser(id, { [IMAGE_COLUMN[kind]]: null });
  await deleteStoredFile(currentImage(existing, kind));
  return toUserDto(updated as userRepo.UserRow);
}
