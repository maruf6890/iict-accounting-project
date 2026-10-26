import { backendClient } from "./backend";

export interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  isActive: boolean;
  createdBy: string | null;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export const apiKeyApi = {
  list: () => backendClient.get<ApiKey[]>("/api-keys"),
  /** The returned `key` is the only time the full secret is available. */
  create: (name: string) => backendClient.post<ApiKey & { key: string }>("/api-keys", { name }),
  revoke: (id: string) => backendClient.delete<void>(`/api-keys/${id}`),
};
