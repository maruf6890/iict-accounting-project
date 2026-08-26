// ---------------------------------------------------------------------------
// Types for the Chart of Accounts module.
// Flat list with parentId (not nested children[]) — the standard way to
// model an arbitrary-depth tree in state: easy to look up, update, or
// delete a single node without walking/rebuilding nested arrays. The tree
// itself is derived at render time (see build-tree.ts).
// ---------------------------------------------------------------------------

export type AccountType = "income" | "expense" | "asset" | "liability";

export interface AccountNode {
  id: string;
  code: string | null;
  nameEn: string;
  nameBn?: string;
  type: AccountType;
  /** null = top-level group (Income, Expenditure, Liabilities, ...). */
  parentId: string | null;
  pageRange?: string | null;
  sortOrder: number;
}

export interface AccountFormValues {
  code: string;
  nameEn: string;
  nameBn: string;
  type: AccountType;
  parentId: string | null;
  pageRange: string;
}

export interface AccountTreeNode extends AccountNode {
  children: AccountTreeNode[];
}
