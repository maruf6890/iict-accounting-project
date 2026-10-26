import { backendClient } from "./backend";

export interface Fund {
  id: number;
  code: string;
  nameEn: string;
  nameBn: string | null;
  description: string | null;
  isActive: boolean;
  groupCount: number;
  headCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface FundInput {
  code: string;
  nameEn: string;
  nameBn?: string | null;
  description?: string | null;
  isActive: boolean;
}

// Funds are addressed by code in the API, the same way external systems use them.
const path = (code: string) => `/funds/${encodeURIComponent(code)}`;

export const fundApi = {
  list: () => backendClient.get<Fund[]>("/funds?pageSize=200"),
  create: (data: FundInput) => backendClient.post<Fund>("/funds", data),
  update: (code: string, data: Partial<FundInput>) => backendClient.patch<Fund>(path(code), data),
  remove: (code: string) => backendClient.delete<void>(path(code)),
};
