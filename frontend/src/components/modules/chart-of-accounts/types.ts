
export type AccountType = "income" | "expense" | "asset" | "liability";

export interface AccountNode {
  id: string;
  code: string | null;
  nameEn: string;
  nameBn?: string;
  type: AccountType;
  /** null = top-level group (Income, Expenditure, Liabilities, ...). */
  parentId: string | null;
  sortOrder: number;
}

export interface AccountFormValues {
  code: string;
  nameEn: string;
  nameBn: string;
  type: AccountType;
  parentId: string | null;
}

export interface AccountTreeNode extends AccountNode {
  children: AccountTreeNode[];
}
