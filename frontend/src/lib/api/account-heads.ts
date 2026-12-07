import { backendClient } from "./backend";

export type AccountType = "income" | "expense" | "asset" | "liability";

export interface AccountHead {
  id: string;
  fundId: number;
  fund: { id: number; code: string; nameEn: string };
  code: string | null;
  nameEn: string;
  nameBn: string | null;
  accountType: AccountType;
  isGroup: boolean;
  parentId: string | null;
  group: { id: string; code: string | null; nameEn: string } | null;
  isActive: boolean;
  sortOrder: number;
  /** Default column headings for this head's detailed budget page, keyed by field. */
  detailLabels: Record<string, string> | null;
  createdAt: string;
  updatedAt: string;
}

export interface AccountHeadInput {
  fundId: number;
  code?: string | null;
  nameEn: string;
  nameBn?: string | null;
  accountType: AccountType;
  parentId: string | null;
  isGroup: boolean;
  isActive: boolean;
  sortOrder?: number;
  detailLabels?: Record<string, string> | null;
}

const PAGE_SIZE = 500;

export const accountHeadApi = {
  /** Every group and head in a fund, active or not, across all pages. */
  listByFund: async (fundId: number) => {
    const rows: AccountHead[] = [];
    for (let page = 1; ; page++) {
      const res = await backendClient.getPage<AccountHead>(
        `/account-heads?fundId=${fundId}&page=${page}&pageSize=${PAGE_SIZE}`,
      );
      rows.push(...res.data);
      if (!res.meta || page >= res.meta.totalPages) return rows;
    }
  },
  create: (data: AccountHeadInput) => backendClient.post<AccountHead>("/account-heads", data),
  // fundId is fixed once a row exists, so it is never sent on update.
  update: (id: string, { fundId: _fundId, ...data }: Partial<AccountHeadInput>) =>
    backendClient.patch<AccountHead>(`/account-heads/${id}`, data),
  remove: (id: string) => backendClient.delete<void>(`/account-heads/${id}`),
};
