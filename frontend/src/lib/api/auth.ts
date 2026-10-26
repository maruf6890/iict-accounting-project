import { backendClient, tokenStore, type AuthTokens } from "./backend";
import type { PermissionCode, UserImageKind, UserRole } from "./users";

export interface BackendUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  jobTitle: string;
  phone: string;
  profilePhotoUrl: string | null;
  signatureUrl: string | null;
  permissions: PermissionCode[];
}

export interface ActivityEntry {
  id: string;
  action: string;
  detail: string | null;
  createdAt: string;
}

// The sidebar and profile page read the signed-in user from this key.
const PROFILE_KEY = "user_profile";

function saveProfile(user: BackendUser) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("user-profile-updated"));
  return user;
}

export const authApi = {
  login: async (email: string, password: string) => {
    const data = await backendClient.post<{ user: BackendUser; tokens: AuthTokens }>("/auth/login", {
      email,
      password,
    });
    tokenStore.set(data.tokens);
    saveProfile(data.user);
    return data.user;
  },
  me: async () => {
    const user = await backendClient.get<BackendUser>("/auth/me");
    saveProfile(user);
    return user;
  },
  logout: async () => {
    const refreshToken = tokenStore.getRefresh();
    tokenStore.clear();
    localStorage.removeItem(PROFILE_KEY);
    if (refreshToken) await backendClient.post<void>("/auth/logout", { refreshToken }).catch(() => undefined);
  },
  isLoggedIn: () => !!tokenStore.getRefresh(),
  /** The signed-in user as last loaded from the backend (kept in localStorage for the sidebar). */
  currentUser: (): BackendUser | null => {
    try {
      return JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "null");
    } catch {
      return null;
    }
  },
};

/** The signed-in user's own profile (self-service). */
export const profileApi = {
  update: async (data: { firstName?: string; lastName?: string; phone?: string }) =>
    saveProfile(await backendClient.patch<BackendUser>("/auth/me", data)),
  activity: (limit = 20) => backendClient.get<ActivityEntry[]>(`/auth/me/activity?limit=${limit}`),
  uploadImage: async (kind: UserImageKind, file: File) =>
    saveProfile(await backendClient.putFile<BackendUser>(`/auth/me/${kind}`, file)),
  removeImage: async (kind: UserImageKind) =>
    saveProfile(await backendClient.delete<BackendUser>(`/auth/me/${kind}`)),
  /** Signs you out everywhere, including this browser. */
  changePassword: (currentPassword: string, newPassword: string) =>
    backendClient.post<void>("/auth/change-password", { currentPassword, newPassword }),
};
