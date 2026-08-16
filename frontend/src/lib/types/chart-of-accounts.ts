import type { AccountGroup } from "./common";

export interface ChartOfAccount {
  accountId: number;
  fundControlId: number;
  parentAccountId?: number | null;
  accountLevel: number;
  accountHead: string;
  accountHeadBangla?: string;
  accountCode: string;
  ugcCode?: string;
  accountGroup?: AccountGroup;
  coaMapping?: string;
  isControlHead: boolean;
  openingBalance: number;
  remarks?: string;
  createdAt: string;
}

export type ChartOfAccountInput = Omit<ChartOfAccount, "accountId" | "createdAt">;
