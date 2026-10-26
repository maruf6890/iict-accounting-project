import { ApiError } from "@/utils/ApiError";
import * as accountHeadRepo from "@/modules/account-heads/account-head.repository";
import { getAccountHeadTree, toAccountHeadDto } from "@/modules/account-heads/account-head.service";
import * as repo from "./fund.repository";
import type { FundRow } from "./fund.repository";
import type { CreateFundBody, FundHeadsQuery, ListFundsQuery, UpdateFundBody } from "./fund.schema";

function toDto(row: FundRow) {
  return {
    id: row.id,
    code: row.code,
    nameEn: row.name_en,
    nameBn: row.name_bn,
    description: row.description,
    isActive: row.is_active,
    groupCount: row.group_count,
    headCount: row.head_count,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

async function requireFund(code: string): Promise<FundRow> {
  const fund = await repo.findByCode(code);
  if (!fund) throw ApiError.notFound(`Fund ${code} not found`);
  return fund;
}

async function assertCodeFree(code: string, ownId?: number): Promise<void> {
  const existing = await repo.findByCode(code);
  if (existing && existing.id !== ownId) {
    throw ApiError.conflict("A fund with this code already exists", [
      { field: "code", message: "Code already in use" },
    ]);
  }
}

export async function listFunds(filters: ListFundsQuery) {
  const { rows, total } = await repo.list(filters);
  return {
    data: rows.map(toDto),
    meta: {
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / filters.pageSize)),
    },
  };
}

export async function getFund(code: string) {
  return toDto(await requireFund(code));
}

export async function createFund(body: CreateFundBody) {
  await assertCodeFree(body.code);
  return toDto(await repo.insert(body));
}

export async function updateFund(code: string, body: UpdateFundBody) {
  const fund = await requireFund(code);
  if (body.code && body.code !== fund.code) await assertCodeFree(body.code, fund.id);
  const updated = await repo.update(fund.id, body);
  if (!updated) throw ApiError.notFound(`Fund ${code} not found`);
  return toDto(updated);
}

export async function deleteFund(code: string): Promise<void> {
  const fund = await requireFund(code);
  if (fund.group_count + fund.head_count > 0) {
    throw ApiError.conflict("This fund still has groups or account heads", [
      { field: "code", message: "Deactivate the fund instead, or remove its groups and heads first" },
    ]);
  }
  await repo.remove(fund.id);
}

export async function listFundGroups(code: string) {
  const fund = await requireFund(code);
  const { rows } = await accountHeadRepo.list({ fundId: fund.id, isGroup: true, page: 1, pageSize: 500 });
  return rows.map(toAccountHeadDto);
}

export async function listFundAccountHeads(code: string, filters: FundHeadsQuery) {
  const fund = await requireFund(code);
  let parentId: string | undefined;
  if (filters.group) {
    const group = await accountHeadRepo.findByCode(fund.id, filters.group);
    if (!group) throw ApiError.notFound(`Group ${filters.group} not found in fund ${code}`);
    parentId = group.id;
  }
  const { rows, total } = await accountHeadRepo.list({
    fundId: fund.id,
    isGroup: false,
    parentId,
    isActive: filters.isActive,
    updatedSince: filters.updatedSince,
    page: filters.page,
    pageSize: filters.pageSize,
  });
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

export async function getFundTree(code: string) {
  const fund = await requireFund(code);
  return { fund: toDto(fund), tree: await getAccountHeadTree({ fundId: fund.id }) };
}
