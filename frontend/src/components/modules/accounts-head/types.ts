import type { AccountHead, AccountType } from "@/lib/api";

export type { AccountHead, AccountType };

export interface AccountTreeNode extends AccountHead {
  children: AccountTreeNode[];
}

export interface AccountFormValues {
  code: string;
  nameEn: string;
  nameBn: string;
  accountType: AccountType;
  parentId: string | null;
  isGroup: boolean;
  isActive: boolean;
}
