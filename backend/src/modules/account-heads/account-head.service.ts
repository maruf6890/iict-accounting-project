import { ApiError } from "@/utils/ApiError";
import * as repo from "./account-head.repository";
import * as fundRepo from "@/modules/funds/fund.repository";
import type {
  AccountHeadTreeRow,
  AccountHeadRow,
} from "./account-head.repository";
import type {
  CreateAccountHeadBody,
  ListAccountHeadsQuery,
  UpdateAccountHeadBody,
} from "./account-head.schema";

export function toAccountHeadDto(row: AccountHeadRow) {
  return {
    id: row.id,
    fundId: row.fund_id,
    fund: { id: row.fund_id, code: row.fund_code, nameEn: row.fund_name_en },
    code: row.code,
    nameEn: row.name_en,
    nameBn: row.name_bn,
    accountType: row.account_type_code as CreateAccountHeadBody["accountType"],
    isGroup: row.is_group,
    parentId: row.parent_id,
    group: row.parent_id
      ? { id: row.parent_id, code: row.group_code, nameEn: row.group_name_en ?? "" }
      : null,
    isActive: row.is_active,
    sortOrder: row.sort_order,
    detailLabels: row.detail_labels,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

async function resolveAccountTypeId(code: string): Promise<number> {
  const id = await repo.getAccountTypeId(code);
  if (id === null) {
    throw ApiError.badRequest("Unknown account type", [
      { field: "accountType", message: `Unknown account type: ${code}` },
    ]);
  }
  return id;
}

async function assertValidParent(
  parentId: string,
  accountTypeId: number,
  fundId: number,
): Promise<void> {
  const parent = await repo.findById(parentId);
  if (!parent) {
    throw ApiError.badRequest("Parent group not found", [
      { field: "parentId", message: "No account head exists with this id" },
    ]);
  }
  if (!parent.is_group) {
    throw ApiError.badRequest("Account heads can only be placed under a group", [
      { field: "parentId", message: "The selected parent is an account head, not a group" },
    ]);
  }
  if (parent.fund_id !== fundId) {
    throw ApiError.badRequest("Parent group belongs to a different fund", [
      { field: "parentId", message: "Pick a group from the same fund" },
    ]);
  }
  if (parent.account_type_id !== accountTypeId) {
    throw ApiError.badRequest("Parent group must have the same account type", [
      { field: "parentId", message: "Parent belongs to a different account type" },
    ]);
  }
}

async function assertCodeFree(fundId: number, code: string, ownId?: string): Promise<void> {
  const existing = await repo.findByCode(fundId, code);
  if (existing && existing.id !== ownId) {
    throw ApiError.conflict("This code is already used in this fund", [
      { field: "code", message: "Code already in use in this fund" },
    ]);
  }
}

export async function listAccountHeads(filters: ListAccountHeadsQuery) {
  const { rows, total } = await repo.list(filters);
  return {
    data: rows.map(toAccountHeadDto),
    meta: {
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / filters.pageSize)),
    },
  };
}

export async function getAccountHead(id: string) {
  const row = await repo.findById(id);
  if (!row) throw ApiError.notFound("Account head not found");
  return toAccountHeadDto(row);
}

export async function createAccountHead(body: CreateAccountHeadBody) {
  const fund = await fundRepo.findById(body.fundId);
  if (!fund) {
    throw ApiError.badRequest("Fund not found", [
      { field: "fundId", message: "No fund exists with this id" },
    ]);
  }

  const accountTypeId = await resolveAccountTypeId(body.accountType);
  if (body.code) await assertCodeFree(body.fundId, body.code);
  if (body.parentId) await assertValidParent(body.parentId, accountTypeId, body.fundId);

  const created = await repo.insert({
    fundId: body.fundId,
    code: body.code ?? null,
    nameEn: body.nameEn,
    nameBn: body.nameBn ?? null,
    accountTypeId,
    parentId: body.parentId ?? null,
    isGroup: body.isGroup,
    sortOrder: body.sortOrder,
    isActive: body.isActive,
  });

  return toAccountHeadDto(created);
}

/** Drops blank headings; no headings left means none are set. */
function cleanLabels(labels: UpdateAccountHeadBody["detailLabels"]) {
  if (!labels) return labels;
  const kept = Object.fromEntries(Object.entries(labels).filter(([, v]) => v.trim()));
  return Object.keys(kept).length > 0 ? kept : null;
}

export async function updateAccountHead(id: string, body: UpdateAccountHeadBody) {
  const existing = await repo.findById(id);
  if (!existing) throw ApiError.notFound("Account head not found");

  let accountTypeId: number | undefined;
  if (body.accountType) {
    accountTypeId = await resolveAccountTypeId(body.accountType);
  }

  if (body.code) await assertCodeFree(existing.fund_id, body.code, id);

  if (body.parentId !== undefined && body.parentId !== null) {
    if (body.parentId === id) {
      throw ApiError.badRequest("An account head cannot be its own parent", [
        { field: "parentId", message: "parentId cannot equal id" },
      ]);
    }
    await assertValidParent(body.parentId, accountTypeId ?? existing.account_type_id, existing.fund_id);
  }

  if (body.isGroup === false && existing.is_group && (await repo.hasChildren(id))) {
    throw ApiError.conflict("A group that still has children can't become an account head", [
      { field: "isGroup", message: "Move or remove its children first" },
    ]);
  }

  const updated = await repo.update(id, {
    code: body.code === undefined ? undefined : body.code,
    nameEn: body.nameEn,
    nameBn: body.nameBn === undefined ? undefined : body.nameBn,
    accountTypeId,
    parentId: body.parentId === undefined ? undefined : body.parentId,
    isGroup: body.isGroup,
    sortOrder: body.sortOrder,
    isActive: body.isActive,
    detailLabels: cleanLabels(body.detailLabels),
  });

  if (!updated) throw ApiError.notFound("Account head not found");
  return toAccountHeadDto(updated);
}

export async function deleteAccountHead(id: string): Promise<void> {
  const existing = await repo.findById(id);
  if (!existing) throw ApiError.notFound("Account head not found");

  if (await repo.hasChildren(id)) {
    throw ApiError.conflict("Cannot delete an account head that has child account heads", [
      { field: "id", message: "Remove or reparent its children first" },
    ]);
  }
  if (await repo.isReferencedByLineItems(id)) {
    throw ApiError.conflict("Cannot delete an account head that is used by budget line items", [
      { field: "id", message: "It is referenced by one or more income/expense line items. Deactivate it instead." },
    ]);
  }

  await repo.remove(id);
}

interface TreeNode {
  id: string;
  code: string | null;
  nameEn: string;
  nameBn: string | null;
  accountType: string;
  isGroup: boolean;
  sortOrder: number;
  depth: number;
  path: string;
  children: TreeNode[];
}

function buildTree(rows: AccountHeadTreeRow[], accountTypeCodeById: Map<number, string>): TreeNode[] {
  const nodeById = new Map<string, TreeNode>();
  const roots: TreeNode[] = [];

  for (const row of rows) {
    nodeById.set(row.id, {
      id: row.id,
      code: row.code,
      nameEn: row.name_en,
      nameBn: row.name_bn,
      accountType: accountTypeCodeById.get(row.account_type_id) ?? "unknown",
      isGroup: row.is_group,
      sortOrder: row.sort_order,
      depth: row.depth,
      path: row.path,
      children: [],
    });
  }

  for (const row of rows) {
    const node = nodeById.get(row.id)!;
    if (row.parent_id && nodeById.has(row.parent_id)) {
      nodeById.get(row.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const bySortOrder = (a: TreeNode, b: TreeNode) => a.sortOrder - b.sortOrder;
  const sortDeep = (nodes: TreeNode[]) => {
    nodes.sort(bySortOrder);
    nodes.forEach((n) => sortDeep(n.children));
  };
  sortDeep(roots);

  return roots;
}

export async function getAccountHeadTree(filters: { fundId?: number; accountType?: string } = {}) {
  const rows = await repo.fetchTree(filters);

  // Small, fixed lookup table (4 rows) — cheap to fetch each call rather
  // than threading a cache through the service layer.
  const accountTypeCodeById = new Map<number, string>();
  for (const code of ["income", "expense", "asset", "liability"] as const) {
    const id = await repo.getAccountTypeId(code);
    if (id !== null) accountTypeCodeById.set(id, code);
  }

  return buildTree(rows, accountTypeCodeById);
}
