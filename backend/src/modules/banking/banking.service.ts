import { ApiError } from "@/utils/ApiError";
import * as fundRepo from "@/modules/funds/fund.repository";
import * as accountHeadRepo from "@/modules/account-heads/account-head.repository";
import * as repo from "./banking.repository";
import type { BankAccountRow, BankRow, BranchRow } from "./banking.repository";
import type {
  CreateBankAccountBody,
  CreateBankBody,
  CreateBranchBody,
  ListBankAccountsQuery,
  UpdateBankAccountBody,
  UpdateBankBody,
  UpdateBranchBody,
} from "./banking.schema";

const bankDto = (r: BankRow) => ({
  id: r.id,
  code: r.code,
  name: r.name,
  isActive: r.is_active,
  branchCount: r.branch_count,
  createdAt: r.created_at.toISOString(),
  updatedAt: r.updated_at.toISOString(),
});

const branchDto = (r: BranchRow) => ({
  id: r.id,
  bankId: r.bank_id,
  name: r.name,
  address: r.address,
  contact: r.contact,
  email: r.email,
  isActive: r.is_active,
  accountCount: r.account_count,
  createdAt: r.created_at.toISOString(),
  updatedAt: r.updated_at.toISOString(),
});

const bankAccountDto = (r: BankAccountRow) => ({
  id: r.id,
  branchId: r.branch_id,
  branch: { id: r.branch_id, name: r.branch_name },
  bank: { id: r.bank_id, code: r.bank_code, name: r.bank_name },
  fundId: r.fund_id,
  fund: { id: r.fund_id, code: r.fund_code, name: r.fund_name_en },
  accountHeadId: r.account_head_id,
  accountHead: { id: r.account_head_id, code: r.account_head_code, name: r.account_head_name_en },
  accountName: r.account_name,
  accountNumber: r.account_number,
  description: r.description,
  isActive: r.is_active,
  createdAt: r.created_at.toISOString(),
  updatedAt: r.updated_at.toISOString(),
});

// --- Banks ---

async function requireBank(id: number) {
  const bank = await repo.findBank(id);
  if (!bank) throw ApiError.notFound("Bank not found");
  return bank;
}

async function assertBankCodeFree(code: string, ownId?: number) {
  const existing = await repo.findBankByCode(code);
  if (existing && existing.id !== ownId) {
    throw ApiError.conflict("A bank with this code already exists", [{ field: "code", message: "Code already in use" }]);
  }
}

export const listBanks = async () => (await repo.listBanks()).map(bankDto);
export const getBank = async (id: number) => bankDto(await requireBank(id));

export async function createBank(body: CreateBankBody) {
  await assertBankCodeFree(body.code);
  return bankDto(await repo.insertBank(body));
}

export async function updateBank(id: number, body: UpdateBankBody) {
  await requireBank(id);
  if (body.code) await assertBankCodeFree(body.code, id);
  return bankDto((await repo.updateBank(id, body)) as BankRow);
}

export async function deleteBank(id: number) {
  const bank = await requireBank(id);
  if (bank.branch_count > 0) {
    throw ApiError.conflict("This bank still has branches", [
      { field: "id", message: "Delete its branches first, or mark the bank inactive" },
    ]);
  }
  await repo.deleteBank(id);
}

// --- Branches ---

async function requireBranch(id: number) {
  const branch = await repo.findBranch(id);
  if (!branch) throw ApiError.notFound("Branch not found");
  return branch;
}

export const listBranches = async (bankId?: number) => (await repo.listBranches(bankId)).map(branchDto);
export const getBranch = async (id: number) => branchDto(await requireBranch(id));

export async function createBranch(body: CreateBranchBody) {
  await requireBank(body.bankId);
  return branchDto(await repo.insertBranch(body.bankId, body));
}

export async function updateBranch(id: number, body: UpdateBranchBody) {
  await requireBranch(id);
  return branchDto((await repo.updateBranch(id, body)) as BranchRow);
}

export async function deleteBranch(id: number) {
  const branch = await requireBranch(id);
  if (branch.account_count > 0) {
    throw ApiError.conflict("This branch still has bank accounts", [
      { field: "id", message: "Delete its bank accounts first, or mark the branch inactive" },
    ]);
  }
  await repo.deleteBranch(id);
}

// --- Bank accounts ---

async function requireBankAccount(id: number) {
  const account = await repo.findBankAccount(id);
  if (!account) throw ApiError.notFound("Bank account not found");
  return account;
}

/** The fund must exist and the account head must be a leaf in that fund. */
async function assertFundAndHead(fundId: number, accountHeadId: string) {
  if (!(await fundRepo.findById(fundId))) {
    throw ApiError.badRequest("Fund not found", [{ field: "fundId", message: "No fund exists with this id" }]);
  }
  const head = await accountHeadRepo.findById(accountHeadId);
  if (!head) {
    throw ApiError.badRequest("Account head not found", [
      { field: "accountHeadId", message: "No account head exists with this id" },
    ]);
  }
  if (head.fund_id !== fundId) {
    throw ApiError.badRequest("The account head belongs to a different fund", [
      { field: "accountHeadId", message: "Pick an account head from the same fund" },
    ]);
  }
  if (head.is_group) {
    throw ApiError.badRequest("Pick an account head, not a group", [
      { field: "accountHeadId", message: "Groups can't hold a bank account" },
    ]);
  }
}

async function assertNumberFree(branchId: number, accountNumber: string, ownId?: number) {
  const existing = await repo.findBankAccountByNumber(branchId, accountNumber);
  if (existing && existing.id !== ownId) {
    throw ApiError.conflict("This account number already exists at this branch", [
      { field: "accountNumber", message: "Account number already in use at this branch" },
    ]);
  }
}

export const listBankAccounts = async (filters: ListBankAccountsQuery) =>
  (await repo.listBankAccounts(filters)).map(bankAccountDto);
export const getBankAccount = async (id: number) => bankAccountDto(await requireBankAccount(id));

export async function createBankAccount(body: CreateBankAccountBody) {
  await requireBranch(body.branchId);
  await assertFundAndHead(body.fundId, body.accountHeadId);
  await assertNumberFree(body.branchId, body.accountNumber);
  return bankAccountDto(await repo.insertBankAccount(body));
}

export async function updateBankAccount(id: number, body: UpdateBankAccountBody) {
  const existing = await requireBankAccount(id);
  const branchId = body.branchId ?? existing.branch_id;
  if (body.branchId) await requireBranch(body.branchId);
  if (body.fundId !== undefined || body.accountHeadId !== undefined) {
    await assertFundAndHead(body.fundId ?? existing.fund_id, body.accountHeadId ?? existing.account_head_id);
  }
  if (body.accountNumber || body.branchId) {
    await assertNumberFree(branchId, body.accountNumber ?? existing.account_number, id);
  }
  return bankAccountDto((await repo.updateBankAccount(id, body)) as BankAccountRow);
}

export async function deleteBankAccount(id: number) {
  await requireBankAccount(id);
  await repo.deleteBankAccount(id);
}
