import { backendClient } from "./backend";

export type UserRole = "director" | "officer" | "accountant" | "teacher" | "guest";
export type PermissionCode = "audit_log" | "manage_user" | "edit_budget" | "audit_budget_bills";
export type UserImageKind = "photo" | "signature";

export interface AppUser {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  /** Path on our own server, e.g. /uploads/profile-photos/<id>.png */
  profilePhotoUrl: string | null;
  signatureUrl: string | null;
  permissions: PermissionCode[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  permissionCodes: PermissionCode[];
}

export interface UpdateUserInput {
  firstName?: string;
  lastName?: string;
  jobTitle?: string;
  email?: string;
  phone?: string;
  role?: UserRole;
  isActive?: boolean;
  /** Sets a new password and signs the user out everywhere. */
  password?: string;
}

const PAGE_SIZE = 100;

export const userApi = {
  list: async () => {
    const users: AppUser[] = [];
    for (let page = 1; ; page++) {
      const res = await backendClient.getPage<AppUser>(`/users?page=${page}&pageSize=${PAGE_SIZE}`);
      users.push(...res.data);
      if (!res.meta || page >= res.meta.totalPages) return users;
    }
  },
  create: (data: CreateUserInput) => backendClient.post<AppUser>("/users", data),
  update: (id: string, data: UpdateUserInput) => backendClient.patch<AppUser>(`/users/${id}`, data),
  setPermissions: (id: string, permissionCodes: PermissionCode[]) =>
    backendClient.put<AppUser>(`/users/${id}/permissions`, { permissionCodes }),
  /** Soft delete: the account is deactivated and signed out, not removed. */
  deactivate: (id: string) => backendClient.delete<void>(`/users/${id}`),
  uploadImage: (id: string, kind: UserImageKind, file: File) =>
    backendClient.putFile<AppUser>(`/users/${id}/${kind}`, file),
  removeImage: (id: string, kind: UserImageKind) => backendClient.delete<AppUser>(`/users/${id}/${kind}`),
};
